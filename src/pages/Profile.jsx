import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Loader2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const TITLE_MAX = 100;
const BIO_MAX = 500;

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [credentials, setCredentials] = useState([]);
  const [newCredential, setNewCredential] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setCredentials(currentUser?.credentials || []);
      } catch (err) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
      setUser(prev => ({ ...prev, ...data }));
    },
    onSuccess: () => {
      toast.success('Profile updated');
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      await updateMutation.mutateAsync({ headshot_url: result.file_url });
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const addCredential = () => {
    if (!newCredential.trim()) return;
    const updated = [...credentials, newCredential];
    setCredentials(updated);
    setNewCredential('');
    updateMutation.mutate({ credentials: updated });
  };

  const removeCredential = (index) => {
    const updated = credentials.filter((_, i) => i !== index);
    setCredentials(updated);
    updateMutation.mutate({ credentials: updated });
  };

  const validateTitle = (value) => {
    const newErrors = { ...errors };
    if (!value?.trim()) {
      newErrors.title = 'Professional title is required';
    } else if (value.length > TITLE_MAX) {
      newErrors.title = `Title must be ${TITLE_MAX} characters or less`;
    } else {
      delete newErrors.title;
    }
    setErrors(newErrors);
    return !newErrors.title;
  };

  const validateBio = (value) => {
    const newErrors = { ...errors };
    if (value && value.length > BIO_MAX) {
      newErrors.bio = `Biography must be ${BIO_MAX} characters or less`;
    } else {
      delete newErrors.bio;
    }
    setErrors(newErrors);
    return !newErrors.bio;
  };

  const handleTitleChange = (value) => {
    setUser(prev => ({ ...prev, title: value }));
    validateTitle(value);
  };

  const handleBioChange = (value) => {
    setUser(prev => ({ ...prev, bio: value }));
    validateBio(value);
  };

  const handleTitleBlur = () => {
    if (validateTitle(user?.title)) {
      updateMutation.mutate({ title: user?.title });
    }
  };

  const handleBioBlur = () => {
    if (validateBio(user?.bio)) {
      updateMutation.mutate({ bio: user?.bio });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="pb-2">
        <h1 className="text-3xl font-bold font-display text-foreground">Chef Profile</h1>
        <p className="text-sm text-muted-foreground mt-2">Your professional information displayed on recipe books and shared recipes</p>
      </div>

      {/* Photo Section */}
      <Card className="p-6 space-y-5 border-primary/20">
        <h2 className="text-lg font-bold text-foreground">Profile Photo</h2>
        <div className="flex gap-8 items-start">
          {user?.headshot_url ? (
            <div className="relative">
              <img src={user.headshot_url} alt="Chef" className="w-32 h-32 rounded-lg object-cover border border-border" />
              <button
                onClick={() => updateMutation.mutate({ headshot_url: null })}
                className="absolute -top-2 -right-2 bg-destructive rounded-full p-1.5 hover:bg-destructive/90 transition-colors"
                aria-label="Remove photo"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          ) : (
            <div className="w-32 h-32 rounded-lg bg-secondary border-2 border-dashed border-border flex items-center justify-center">
              <p className="text-xs text-muted-foreground text-center px-2">No photo</p>
            </div>
          )}
          <div className="flex-1 space-y-4">
            <p className="text-sm text-muted-foreground">Square photo recommended (500×500px or larger, JPG/PNG)</p>
            <label>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
              <Button
                asChild
                variant="outline"
                disabled={uploading}
              >
                <span className="cursor-pointer">
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Photo
                    </>
                  )}
                </span>
              </Button>
            </label>
          </div>
        </div>
      </Card>

      {/* Basic Info */}
      <Card className="p-6 space-y-6 border-accent/20">
        <h2 className="text-lg font-bold text-foreground">Professional Information</h2>

        <div className="space-y-2.5">
          <Label htmlFor="title" className="text-sm font-medium">
            Professional Title
            <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            placeholder="e.g., Executive Chef, Head Cook"
            value={user?.title || ''}
            onChange={(e) => handleTitleChange(e.target.value)}
            onBlur={handleTitleBlur}
            className={errors.title ? 'border-destructive focus-visible:ring-destructive/50' : ''}
            maxLength={TITLE_MAX}
          />
          <div className="flex items-center justify-between">
            <div className="h-5">
              {errors.title && (
                <p className="text-xs text-destructive font-medium">{errors.title}</p>
              )}
            </div>
            <p className={`text-xs ${(user?.title || '').length > TITLE_MAX * 0.9 ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
              {(user?.title || '').length} / {TITLE_MAX}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <Label htmlFor="bio" className="text-sm font-medium">Biography</Label>
          <Textarea
            id="bio"
            placeholder="Share your culinary background, philosophy, and experience..."
            rows={6}
            value={user?.bio || ''}
            onChange={(e) => handleBioChange(e.target.value)}
            onBlur={handleBioBlur}
            className={errors.bio ? 'border-destructive focus-visible:ring-destructive/50' : ''}
            maxLength={BIO_MAX}
          />
          <div className="flex items-center justify-between">
            <div className="h-5">
              {errors.bio && (
                <p className="text-xs text-destructive font-medium">{errors.bio}</p>
              )}
            </div>
            <p className={`text-xs ${(user?.bio || '').length > BIO_MAX * 0.9 ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
              {(user?.bio || '').length} / {BIO_MAX}
            </p>
          </div>
        </div>
      </Card>

      {/* Credentials */}
      <Card className="p-6 space-y-6 border-secondary/40">
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-foreground">Credentials & Certifications</h2>
          <p className="text-sm text-muted-foreground">Add culinary credentials, certifications, awards, and affiliations</p>
        </div>

        <div className="space-y-2.5">
          {credentials.map((cred, i) => (
            <div key={i} className="flex items-center justify-between bg-secondary/60 p-3.5 rounded-md">
              <span className="text-sm font-medium">{cred}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeCredential(i)}
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                aria-label="Remove credential"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex gap-2.5 pt-2">
          <Input
            placeholder="e.g., Certified Executive Chef, CIA Graduate"
            value={newCredential}
            onChange={(e) => setNewCredential(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCredential()}
          />
          <Button onClick={addCredential} variant="outline">Add</Button>
        </div>
      </Card>

      {/* Preview */}
      <Card className="p-6 space-y-5 border-accent/30 bg-accent/5">
        <h2 className="text-lg font-bold text-foreground">Preview</h2>
        <div className="bg-white dark:bg-card p-5 rounded-lg border border-border space-y-4">
          <div className="flex gap-4">
            {user?.headshot_url && (
              <img src={user.headshot_url} alt="Chef" className="w-20 h-20 rounded-lg object-cover" />
            )}
            <div className="flex-1">
              <p className="font-semibold text-sm">{user?.full_name}</p>
              {user?.title && <p className="text-xs text-muted-foreground">{user.title}</p>}
              {user?.bio && <p className="text-xs text-foreground/80 mt-2 line-clamp-2">{user.bio}</p>}
            </div>
          </div>
          {credentials.length > 0 && (
            <div className="pt-4 border-t border-border/50">
              <p className="text-xs font-semibold text-muted-foreground mb-2.5 uppercase tracking-wide">Credentials</p>
              <ul className="space-y-1.5">
                {credentials.slice(0, 3).map((c, i) => (
                  <li key={i} className="text-xs text-foreground/70">• {c}</li>
                ))}
                {credentials.length > 3 && <li className="text-xs text-foreground/70 italic">+ {credentials.length - 3} more</li>}
              </ul>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}