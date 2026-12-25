import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus,
  Search,
  Trash2,
  AlertCircle,
  FileJson,
  FileSearch,
  RefreshCw,
  Copy,
  Download,
  Upload,
} from 'lucide-react';
import { MasterDetail } from '@/components/layout/master-detail';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ProfileEditor } from '@/components/profile-editor';
import { ProfileCreateDialog } from '@/components/profiles/profile-create-dialog';
import { OpenRouterQuickStart } from '@/components/profiles/openrouter-quick-start';
import {
  useProfiles,
  useDeleteProfile,
  useDiscoverProfileOrphans,
  useRegisterProfileOrphans,
  useCopyProfile,
  useExportProfile,
  useImportProfile,
} from '@/hooks/use-profiles';
import { useOpenRouterModels } from '@/hooks/use-openrouter-models';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import type { ApiProfileExportBundle, Profile } from '@/lib/api-client';
import type { ProviderPreset } from '@/lib/provider-presets';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function ApiPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useProfiles();
  const deleteMutation = useDeleteProfile();
  const discoverOrphansMutation = useDiscoverProfileOrphans();
  const registerOrphansMutation = useRegisterProfileOrphans();
  const copyProfileMutation = useCopyProfile();
  const exportProfileMutation = useExportProfile();
  const importProfileMutation = useImportProfile();
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [createMode, setCreateMode] = useState<ProviderPreset['id'] | 'normal'>('normal');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editorHasChanges, setEditorHasChanges] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<string | null>(null);
  const [copyDialogOpen, setCopyDialogOpen] = useState(false);
  const [orphansFound, setOrphansFound] = useState<{ total: number; valid: number } | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  useOpenRouterModels();
  const profiles = useMemo(() => data?.profiles || [], [data?.profiles]);
  const filteredProfiles = useMemo(
    () => profiles.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [profiles, searchQuery]
  );
  const selectedProfileData = selectedProfile
    ? profiles.find((p) => p.name === selectedProfile)
    : null;

  const openCreateDialog = (mode: ProviderPreset['id'] | 'normal') => {
    setCreateMode(mode);
    setCreateDialogOpen(true);
  };

  const switchToProfile = (name: string) => {
    if (editorHasChanges && selectedProfile !== name) {
      setPendingSwitch(name);
    } else {
      setSelectedProfile(name);
      setDetailOpen(true);
    }
  };

  const handleDelete = (name: string) => {
    deleteMutation.mutate(name, {
      onSuccess: () => {
        if (selectedProfile === name) {
          setSelectedProfile(null);
          setDetailOpen(false);
          setEditorHasChanges(false);
          setPendingSwitch(null);
        }
        setDeleteConfirm(null);
      },
    });
  };

  const handleCreateSuccess = (name: string) => {
    setCreateDialogOpen(false);
    switchToProfile(name);
  };
  const handleProfileSelect = (name: string) => {
    switchToProfile(name);
  };

  const triggerDownload = (filename: string, bundle: ApiProfileExportBundle) => {
    const content = JSON.stringify(bundle, null, 2) + '\n';
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleDiscoverOrphans = async () => {
    try {
      const result = await discoverOrphansMutation.mutateAsync();
      if (result.orphans.length === 0) {
        toast.success(t('apiProfiles.noOrphansFound'));
        return;
      }

      const validCount = result.orphans.filter((orphan) => orphan.validation.valid).length;
      setOrphansFound({ total: result.orphans.length, valid: validCount });
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const handleRegisterOrphans = async () => {
    setOrphansFound(null);
    try {
      const registration = await registerOrphansMutation.mutateAsync({});
      const skippedMessage =
        registration.skipped.length > 0
          ? t('apiProfiles.registeredWithSkipped', { count: registration.skipped.length })
          : '';
      toast.success(
        t('apiProfiles.registeredProfiles', { count: registration.registered.length }) +
          skippedMessage
      );
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const handleCopySelectedProfile = async (destination: string) => {
    if (!selectedProfileData) return;
    setCopyDialogOpen(false);

    try {
      const result = await copyProfileMutation.mutateAsync({
        name: selectedProfileData.name,
        data: { destination },
      });
      switchToProfile(destination);
      if (result.warnings && result.warnings.length > 0) {
        toast.info(result.warnings.join('\n'));
      }
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const handleExportSelectedProfile = async () => {
    if (!selectedProfileData) return;
    try {
      const result = await exportProfileMutation.mutateAsync({ name: selectedProfileData.name });
      triggerDownload(`${selectedProfileData.name}.ccs-profile.json`, result.bundle);
      if (result.redacted) {
        toast.info(t('apiProfiles.exportRedacted'));
      } else {
        toast.success(t('apiProfiles.exportDownloaded'));
      }
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const handleImportClick = () => {
    importFileInputRef.current?.click();
  };

  const handleImportFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      const bundle = JSON.parse(rawText) as ApiProfileExportBundle;
      const result = await importProfileMutation.mutateAsync({ bundle });
      if (result.name) {
        switchToProfile(result.name);
      }
      if (result.warnings && result.warnings.length > 0) {
        toast.info(result.warnings.join('\n'));
      }
    } catch (error) {
      toast.error((error as Error).message || t('apiProfiles.importFailed'));
    }
  };

  const list = (
    <>
      <div className="space-y-2 border-b p-3">
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" onClick={() => openCreateDialog('normal')}>
            <Plus />
            {t('apiProfiles.new')}
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            onClick={() => void handleDiscoverOrphans()}
            disabled={discoverOrphansMutation.isPending || registerOrphansMutation.isPending}
            aria-label={t('apiProfiles.discoverOrphans')}
            title={t('apiProfiles.discoverOrphans')}
          >
            <FileSearch className={cn(discoverOrphansMutation.isPending && 'animate-pulse')} />
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            onClick={handleImportClick}
            disabled={importProfileMutation.isPending}
            aria-label={t('apiProfiles.importProfileBundle')}
            title={t('apiProfiles.importProfileBundle')}
          >
            <Upload />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2 size-4 text-muted-foreground" />
          <Input
            placeholder={t('apiProfiles.searchPlaceholder')}
            aria-label={t('apiProfiles.searchPlaceholder')}
            className="h-8 pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        {isLoading ? (
          <div className="p-4 text-sm text-muted-foreground">
            {t('apiProfiles.loadingProfiles')}
          </div>
        ) : isError ? (
          <div className="p-4 text-center">
            <div className="space-y-3 py-8">
              <AlertCircle className="w-12 h-12 mx-auto text-destructive/50" />
              <div>
                <p className="text-sm font-medium">{t('apiProfiles.failedLoadTitle')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('apiProfiles.failedLoadDesc')}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4 mr-1" />
                {t('apiProfiles.retry')}
              </Button>
            </div>
          </div>
        ) : filteredProfiles.length === 0 ? (
          <div className="p-4 text-center">
            {profiles.length === 0 ? (
              <div className="space-y-3 py-8">
                <FileJson className="w-12 h-12 mx-auto text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{t('apiProfiles.noProfilesYet')}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t('apiProfiles.noProfilesDesc')}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => openCreateDialog('normal')}>
                  <Plus className="w-4 h-4 mr-1" />
                  {t('apiProfiles.createProfile')}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4">
                {t('apiProfiles.noProfileMatch', { query: searchQuery })}
              </p>
            )}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filteredProfiles.map((profile) => (
              <ProfileListItem
                key={profile.name}
                profile={profile}
                isSelected={selectedProfile === profile.name}
                onSelect={() => handleProfileSelect(profile.name)}
                onDelete={() => setDeleteConfirm(profile.name)}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </>
  );

  return (
    <>
      <MasterDetail list={list} detailOpen={detailOpen} onBack={() => setDetailOpen(false)}>
        {selectedProfileData ? (
          <ProfileEditor
            key={selectedProfileData.name}
            profileName={selectedProfileData.name}
            profileTarget={selectedProfileData.target}
            onDelete={() => setDeleteConfirm(selectedProfileData.name)}
            onHasChangesUpdate={setEditorHasChanges}
            headerActions={
              <>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setCopyDialogOpen(true)}
                  disabled={copyProfileMutation.isPending}
                  aria-label={t('apiProfiles.copy')}
                  title={t('apiProfiles.copy')}
                >
                  <Copy />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => void handleExportSelectedProfile()}
                  disabled={exportProfileMutation.isPending}
                  aria-label={t('apiProfiles.export')}
                  title={t('apiProfiles.export')}
                >
                  <Download />
                </Button>
              </>
            }
          />
        ) : (
          <OpenRouterQuickStart
            hasProfiles={profiles.length > 0}
            profileCount={profiles.length}
            onCliproxyClick={() => {
              navigate('/cliproxy/ai-providers');
            }}
            onOpenRouterClick={() => openCreateDialog('openrouter')}
            onAlibabaCodingPlanClick={() => openCreateDialog('alibaba-coding-plan')}
            onOllamaClick={() => openCreateDialog('ollama')}
            onLlamacppClick={() => openCreateDialog('llamacpp')}
            onCustomClick={() => openCreateDialog('normal')}
          />
        )}
      </MasterDetail>

      <input
        ref={importFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(event) => void handleImportFileChange(event)}
      />

      <ProfileCreateDialog
        open={isCreateDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
        initialMode={createMode}
      />

      <CopyProfileDialog
        key={`${selectedProfileData?.name}:${copyDialogOpen}`}
        open={copyDialogOpen}
        sourceName={selectedProfileData?.name ?? ''}
        onOpenChange={setCopyDialogOpen}
        onCopy={(destination) => void handleCopySelectedProfile(destination)}
      />

      <ConfirmDialog
        open={orphansFound !== null}
        title={t('apiProfiles.registerTitle')}
        description={t('apiProfiles.confirmRegisterOrphans', {
          total: orphansFound?.total ?? 0,
          valid: orphansFound?.valid ?? 0,
        })}
        confirmText={t('apiProfiles.register')}
        onConfirm={() => void handleRegisterOrphans()}
        onCancel={() => setOrphansFound(null)}
      />

      <ConfirmDialog
        open={!!deleteConfirm}
        title={t('apiProfiles.deleteProfileTitle')}
        description={t('apiProfiles.deleteProfileDesc', { name: deleteConfirm ?? '' })}
        confirmText={t('apiProfiles.delete')}
        variant="destructive"
        onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
        onCancel={() => setDeleteConfirm(null)}
      />

      <ConfirmDialog
        open={!!pendingSwitch}
        title={t('apiProfiles.unsavedChangesTitle')}
        description={t('apiProfiles.unsavedChangesDesc', {
          current: selectedProfile ?? '',
          next: pendingSwitch ?? '',
        })}
        confirmText={t('apiProfiles.discardSwitch')}
        variant="destructive"
        onConfirm={() => {
          setEditorHasChanges(false);
          setSelectedProfile(pendingSwitch);
          setDetailOpen(true);
          setPendingSwitch(null);
        }}
        onCancel={() => setPendingSwitch(null)}
      />
    </>
  );
}

function CopyProfileDialog({
  open,
  sourceName,
  onOpenChange,
  onCopy,
}: {
  open: boolean;
  sourceName: string;
  onOpenChange: (open: boolean) => void;
  onCopy: (destination: string) => void;
}) {
  const { t } = useTranslation();
  const [name, setName] = useState(`${sourceName}-copy`);
  const destination = name.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (destination) onCopy(destination);
          }}
        >
          <DialogTitle>{t('apiProfiles.copyTitle', { name: sourceName })}</DialogTitle>
          <div className="space-y-1.5">
            <Label htmlFor="copy-profile-name">{t('apiProfiles.newName')}</Label>
            <Input
              id="copy-profile-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('confirmDialog.cancel')}
            </Button>
            <Button type="submit" disabled={!destination}>
              {t('apiProfiles.copy')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProfileListItem({
  profile,
  isSelected,
  onSelect,
  onDelete,
}: {
  profile: Profile;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const status = profile.configured ? t('apiProfiles.configured') : t('apiProfiles.notConfigured');

  return (
    <div
      className={cn(
        'group flex items-center rounded-md pr-1 transition-colors',
        isSelected ? 'bg-muted' : 'hover:bg-muted/60'
      )}
    >
      <button
        type="button"
        aria-current={isSelected ? 'true' : undefined}
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 py-1.5 pointer-coarse:min-h-11 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          role="img"
          aria-label={status}
          title={status}
          className={cn(
            'size-2 shrink-0 rounded-full',
            profile.configured ? 'bg-success' : 'bg-warning'
          )}
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className={cn('truncate text-sm', isSelected && 'font-medium')}>
              {profile.name}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {profile.target || 'claude'}
            </span>
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {profile.settingsPath}
          </span>
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7 text-muted-foreground hover:text-destructive lg:opacity-0 lg:focus-visible:opacity-100 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
        onClick={onDelete}
        aria-label={`${t('apiProfiles.delete')}: ${profile.name}`}
        title={t('apiProfiles.delete')}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
