import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Target, 
  AlertTriangle, 
  Save, 
  Loader2, 
  CheckCircle2,
  User as UserIcon,
  Globe,
  Mail,
  Camera,
  ChevronDown,
  Coins,
  ZoomIn,
  ZoomOut,
  Search
} from 'lucide-react';
import { User } from '../types';
import { cn } from '../lib/utils';
import { COUNTRIES } from '../constants/countries';

export default function Settings({ user, token, onUpdate }: { 
  user: User | null, 
  token: string | null,
  onUpdate: (user: User) => void
}) {
  const [savingsGoal, setSavingsGoal] = useState(user?.savings_goal.toString() || '0');
  const [spendingLimit, setSpendingLimit] = useState(user?.spending_limit.toString() || '0');
  const [countryCode, setCountryCode] = useState(user?.country_code || COUNTRIES[0].code);
  const [currency, setCurrency] = useState(user?.currency || COUNTRIES[0].currency);
  const [profilePicture, setProfilePicture] = useState(user?.profile_picture || '');
  const [imageScale, setImageScale] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCountrySelect = (code: string) => {
    const country = COUNTRIES.find(c => c.code === code);
    if (country) {
      setCountryCode(country.code);
      setCurrency(country.currency);
      setIsCountryDropdownOpen(false);
      // Update parent immediately for country/currency if needed, 
      // but usually we wait for save for these. 
      // However, for flags to "show", we need to render them as images.
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setProfilePicture(base64);
        setImageScale(1);
        // Immediate update for the header/sidebar
        if (user) {
          onUpdate({ ...user, profile_picture: base64, profile_picture_scale: 1 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Update parent when scale changes for immediate feedback in header
  useEffect(() => {
    if (user && profilePicture === user.profile_picture && imageScale !== user.profile_picture_scale) {
      const timer = setTimeout(() => {
        onUpdate({ ...user, profile_picture_scale: imageScale });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [imageScale, user, profilePicture, onUpdate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const selectedCountry = COUNTRIES.find(c => c.code === countryCode);

    try {
      const res = await fetch('/api/user/settings', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          savings_goal: parseFloat(savingsGoal),
          spending_limit: parseFloat(spendingLimit),
          country: selectedCountry?.name || user?.country,
          country_code: countryCode,
          currency: currency,
          profile_picture: profilePicture,
          profile_picture_scale: imageScale
        }),
      });

      if (!res.ok) throw new Error('Error al guardar');
      
      onUpdate({
        ...user!,
        savings_goal: parseFloat(savingsGoal),
        spending_limit: parseFloat(spendingLimit),
        country: selectedCountry?.name || user?.country!,
        country_code: countryCode,
        currency: currency,
        profile_picture: profilePicture,
        profile_picture_scale: imageScale
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Error al guardar la configuración');
    } finally {
      setLoading(false);
    }
  };

  const filteredCountries = COUNTRIES.filter(c => 
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const currentCountry = COUNTRIES.find(c => c.code === countryCode);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Configuración</h2>
        <p className="text-zinc-500">Personaliza tus metas y límites financieros.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Profile Info */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-emerald-500" />
            Información de Perfil
          </h3>
          <div className="space-y-8">
            <div className="flex flex-col items-center gap-6">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-emerald-500 flex items-center justify-center text-white font-bold text-4xl border-4 border-white dark:border-zinc-800 shadow-xl">
                  {profilePicture ? (
                    <img 
                      src={profilePicture} 
                      alt="Profile" 
                      className="w-full h-full object-cover transition-transform duration-200" 
                      style={{ transform: `scale(${imageScale})` }}
                    />
                  ) : (
                    user?.name.charAt(0)
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 p-2.5 bg-emerald-500 text-white rounded-full shadow-lg hover:bg-emerald-600 transition-colors border-2 border-white dark:border-zinc-800"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {profilePicture && (
                <div className="w-full max-w-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    <span>Ajustar tamaño</span>
                    <span>{Math.round(imageScale * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ZoomOut className="w-4 h-4 text-zinc-400" />
                    <input 
                      type="range" 
                      min="1" 
                      max="3" 
                      step="0.1" 
                      value={imageScale}
                      onChange={(e) => setImageScale(parseFloat(e.target.value))}
                      className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <ZoomIn className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>
              )}

              <div className="text-center">
                <p className="font-bold text-xl">{user?.name}</p>
                <p className="text-sm text-zinc-500">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative" ref={dropdownRef}>
                <label className="block text-sm font-medium mb-2">País</label>
                <button
                  type="button"
                  onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                  className="w-full flex items-center justify-between pl-4 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent hover:border-emerald-500 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img src={currentCountry?.flag} alt="" className="w-6 h-4 object-cover rounded-sm shadow-sm" />
                    <span className="font-medium">{currentCountry?.name}</span>
                  </div>
                  <ChevronDown className={cn("w-4 h-4 text-zinc-400 transition-transform", isCountryDropdownOpen && "rotate-180")} />
                </button>

                {isCountryDropdownOpen && (
                  <div className="absolute z-50 w-full mt-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-2 border-b border-zinc-100 dark:border-zinc-800">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input 
                          type="text" 
                          placeholder="Buscar país..."
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {filteredCountries.map(c => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleCountrySelect(c.code)}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors",
                            countryCode === c.code && "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                          )}
                        >
                          <img src={c.flag} alt="" className="w-6 h-4 object-cover rounded-sm shadow-sm" />
                          <span className="text-sm font-medium">{c.name}</span>
                          {countryCode === c.code && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Moneda</label>
                <div className="relative">
                  <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type="text"
                    readOnly
                    value={`${currentCountry?.currency} (${currentCountry?.symbol})`}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Goals */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            Metas y Límites
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-500" />
                  Meta de Ahorro Mensual
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">
                    {currentCountry?.symbol}
                  </span>
                  <input
                    type="number"
                    value={savingsGoal}
                    onChange={(e) => setSavingsGoal(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
                <p className="text-xs text-zinc-500 mt-1">Tu objetivo de ahorro neto al final del mes.</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  Límite de Gasto Mensual
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">
                    {currentCountry?.symbol}
                  </span>
                  <input
                    type="number"
                    value={spendingLimit}
                    onChange={(e) => setSpendingLimit(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
                <p className="text-xs text-zinc-500 mt-1">Recibirás una notificación si tus gastos superan este monto.</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                success ? <CheckCircle2 className="w-5 h-5" /> : <Save className="w-5 h-5" />
              )}
              {success ? 'Guardado' : 'Guardar Cambios'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
