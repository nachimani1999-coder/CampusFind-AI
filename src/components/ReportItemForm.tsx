import React, { useState } from 'react';
import {
  PlusCircle,
  FileQuestion,
  CheckCircle2,
  Upload,
  X,
  MapPin,
  Calendar,
  Tag,
  AlertCircle,
  Sparkles,
  Camera,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { ItemCategory, ItemReport, ItemType, ContactPreference, User } from '../types/index.ts';

interface ReportItemFormProps {
  initialType?: ItemType;
  user: User | null;
  onSubmit: (reportData: Partial<ItemReport>) => Promise<ItemReport>;
  onSuccess: (newItem: ItemReport) => void;
  onCancel?: () => void;
  editingItem?: ItemReport | null;
}

const CATEGORIES: ItemCategory[] = [
  'Electronics',
  'ID Cards',
  'Bags',
  'Clothing',
  'Books',
  'Accessories',
  'Keys',
  'Water Bottles',
  'Other',
];

const POPULAR_COLORS = [
  'Black',
  'Dark Blue',
  'Light Blue',
  'Silver',
  'Gray',
  'White',
  'Red',
  'Green',
  'Gold',
  'Brown',
];

const CAMPUS_LOCATIONS = [
  'Main Library - 1st Floor Lobby & Cafe',
  'Main Library - 2nd Floor Quiet Study Area',
  'Main Library - 3rd Floor Book Stacks',
  'Student Union - Dining Commons Food Court',
  'Student Union - 2nd Floor Study Lounges',
  'Campus Recreation Center - Basketball Courts',
  'Campus Recreation Center - Locker Area',
  'Engineering Hall - 1st Floor Hallway / Rm 104',
  'Engineering Hall - Makerspace Robotics Lab',
  'Science Center - Physics Lecture Hall 304',
  'Science Center - Chemistry Labs',
  'Central Quad - Benches near Fountain',
  'North Parking Lot & Transit Bus Loop',
  'Performing Arts Center - Main Theater Hall',
];

export const ReportItemForm: React.FC<ReportItemFormProps> = ({
  initialType = 'lost',
  user,
  onSubmit,
  onSuccess,
  onCancel,
  editingItem,
}) => {
  const [type, setType] = useState<ItemType>(editingItem ? editingItem.type : initialType);
  const [title, setTitle] = useState(editingItem ? editingItem.title : '');
  const [category, setCategory] = useState<ItemCategory>(editingItem ? editingItem.category : 'Electronics');
  const [color, setColor] = useState(editingItem ? editingItem.color : '');
  const [customColor, setCustomColor] = useState('');
  const [location, setLocation] = useState(editingItem ? editingItem.location : '');
  const [customLocation, setCustomLocation] = useState('');
  const [date, setDate] = useState(
    editingItem ? editingItem.date : new Date().toISOString().split('T')[0]
  );
  const [description, setDescription] = useState(editingItem ? editingItem.description : '');
  const [contactPreference, setContactPreference] = useState<ContactPreference>(
    editingItem ? editingItem.contactPreference : 'in_app'
  );
  const [contactPhone, setContactPhone] = useState(editingItem ? editingItem.contactPhone || '' : '');
  const [imagePreview, setImagePreview] = useState<string | undefined>(editingItem?.imageUrl);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image size should not exceed 5MB.' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.image;
        return copy;
      });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(undefined);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Item name is required.';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Item name must be at least 3 characters.';
    }

    const finalColor = customColor.trim() || color;
    if (!finalColor) {
      newErrors.color = 'Please select or specify a color.';
    }

    const finalLocation = customLocation.trim() || location;
    if (!finalLocation) {
      newErrors.location = 'Please select or enter a campus location.';
    }

    if (!date) {
      newErrors.date = 'Date is required.';
    } else {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (selectedDate > today) {
        newErrors.date = 'Date cannot be in the future.';
      }
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required to help our matching engine.';
    } else if (description.trim().length < 15) {
      newErrors.description = 'Please describe the item in more detail (at least 15 characters).';
    }

    if (contactPreference === 'phone' && !contactPhone.trim()) {
      newErrors.contactPhone = 'Phone number is required when phone contact is selected.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const finalColor = customColor.trim() || color;
      const finalLocation = customLocation.trim() || location;

      const payload: Partial<ItemReport> = {
        type,
        title: title.trim(),
        category,
        color: finalColor,
        location: finalLocation,
        date,
        description: description.trim(),
        imageUrl: imagePreview,
        contactPreference,
        contactPhone: contactPhone.trim() || undefined,
        userName: user ? user.name : 'Campus Student',
        userEmail: user ? user.email : 'student@campus.edu',
      };

      const result = await onSubmit(payload);
      onSuccess(result);
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to submit report. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
                <PlusCircle className="w-5 h-5" />
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {editingItem ? 'Edit Report' : 'File a Campus Item Report'}
              </h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Provide thorough details. Our intelligent engine matches reports automatically as soon as submitted.
            </p>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Global Error Notice */}
        {errors.form && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Report Type Selector (Lost vs Found) */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Report Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`p-4 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer ${
                type === 'lost'
                  ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              <FileQuestion className={`w-5 h-5 ${type === 'lost' ? 'text-rose-600' : 'text-slate-400'}`} />
              <div className="text-left">
                <div>I Lost Something</div>
                <div className="text-[11px] font-normal opacity-80">Searching for my belongings</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setType('found')}
              className={`p-4 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer ${
                type === 'found'
                  ? 'border-sky-500 bg-sky-50 text-sky-800 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              <CheckCircle2 className={`w-5 h-5 ${type === 'found' ? 'text-sky-600' : 'text-slate-400'}`} />
              <div className="text-left">
                <div>I Found Something</div>
                <div className="text-[11px] font-normal opacity-80">Turned in or held for owner</div>
              </div>
            </button>
          </div>
        </div>

        {/* 2. Item Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. MacBook Air M2, Hydro Flask 32oz, Blue Student ID"
              className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all ${
                errors.title ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
              }`}
            />
            {errors.title && <p className="text-xs text-rose-500">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ItemCategory)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. Color & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Primary Color <span className="text-rose-500">*</span>
            </label>
            {/* Quick color preset chips */}
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => {
                    setColor(c);
                    setCustomColor('');
                  }}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    color === c && !customColor
                      ? 'bg-sky-600 text-white border-sky-600 font-bold'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value);
                setColor('');
              }}
              placeholder="Or specify custom color (e.g. Cobalt Blue, Teal, Rose Gold)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all mt-1"
            />
            {errors.color && <p className="text-xs text-rose-500">{errors.color}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Date {type === 'lost' ? 'Lost' : 'Found'} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all ${
                  errors.date ? 'border-rose-400' : 'border-slate-200'
                }`}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDate(new Date().toISOString().split('T')[0])}
                className="text-xs text-sky-600 hover:underline"
              >
                Today
              </button>
              <span className="text-slate-300">&bull;</span>
              <button
                type="button"
                onClick={() => {
                  const y = new Date();
                  y.setDate(y.getDate() - 1);
                  setDate(y.toISOString().split('T')[0]);
                }}
                className="text-xs text-sky-600 hover:underline"
              >
                Yesterday
              </button>
            </div>
            {errors.date && <p className="text-xs text-rose-500">{errors.date}</p>}
          </div>
        </div>

        {/* 4. Campus Location */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Campus Location <span className="text-rose-500">*</span>
          </label>
          <select
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setCustomLocation('');
            }}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all cursor-pointer"
          >
            <option value="">-- Choose Common Campus Hub --</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={customLocation}
            onChange={(e) => {
              setCustomLocation(e.target.value);
              setLocation('');
            }}
            placeholder="Or type specific room / campus spot (e.g. Chemistry Hall Rm 212, Quad Bench by Elm tree)"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all mt-1"
          />
          {errors.location && <p className="text-xs text-rose-500">{errors.location}</p>}
        </div>

        {/* 5. Item Description */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">
              {description.length} chars (minimum 15)
            </span>
          </div>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe unique characteristics, brand, model, scratches, stickers, contents, or case. The more detail you provide, the higher our semantic matching accuracy will be."
            className={`w-full p-4 rounded-xl border text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all ${
              errors.description ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
            }`}
          />
          {errors.description && <p className="text-xs text-rose-500">{errors.description}</p>}
        </div>

        {/* 6. Optional Photo Upload */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
            <span>Item Photo (Optional)</span>
            <span className="text-xs text-slate-400 font-normal">Supports PNG, JPG, WebP up to 5MB</span>
          </label>

          {imagePreview ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-48 bg-slate-100 flex items-center justify-center group">
              <img src={imagePreview} alt="Uploaded item preview" className="w-full h-full object-contain" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-3 right-3 p-2 bg-slate-900/80 text-white rounded-full hover:bg-rose-600 transition-colors shadow-lg cursor-pointer"
                title="Remove photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-slate-50 hover:bg-sky-50/30 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-slate-200 group-hover:bg-sky-100 text-slate-500 group-hover:text-sky-600 flex items-center justify-center transition-colors mb-2">
                <Camera className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700">Click to upload photo or take picture</p>
              <p className="text-xs text-slate-400 mt-0.5">Allows visual similarity comparison with Gemini</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
          {errors.image && <p className="text-xs text-rose-500">{errors.image}</p>}
        </div>

        {/* 7. Contact Preference & Privacy */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Contact Preference <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setContactPreference('in_app')}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                contactPreference === 'in_app'
                  ? 'border-sky-500 bg-sky-50 text-sky-800 ring-1 ring-sky-500'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                In-App Safe Relay
              </div>
              <div className="text-[11px] text-slate-500 font-normal">
                Recommended. Mask your private email & phone until claim verified.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setContactPreference('email')}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                contactPreference === 'email'
                  ? 'border-sky-500 bg-sky-50 text-sky-800 ring-1 ring-sky-500'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold mb-1">Campus Email</div>
              <div className="text-[11px] text-slate-500 font-normal">
                Direct university email correspondence upon match interest.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setContactPreference('phone')}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                contactPreference === 'phone'
                  ? 'border-sky-500 bg-sky-50 text-sky-800 ring-1 ring-sky-500'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold mb-1">Phone / SMS</div>
              <div className="text-[11px] text-slate-500 font-normal">
                Provide a mobile number for urgent SMS text coordinate.
              </div>
            </button>
          </div>

          {contactPreference === 'phone' && (
            <div className="mt-3 space-y-1">
              <label className="text-xs text-slate-600 font-medium">Mobile Phone Number</label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(555) 019-4822"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all ${
                  errors.contactPhone ? 'border-rose-400' : 'border-slate-200'
                }`}
              />
              {errors.contactPhone && <p className="text-xs text-rose-500">{errors.contactPhone}</p>}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 text-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting & Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{editingItem ? 'Update Report' : 'Submit & Run Matcher'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
