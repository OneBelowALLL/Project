import React from 'react';
import { AppSettings } from '../types';
import { X, Save } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  onSave 
}) => {
  const [localSettings, setLocalSettings] = React.useState<AppSettings>(settings);

  // Sync local state when modal opens or settings change externally
  React.useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Calculator Settings</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Toggle Magic */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-base font-medium text-gray-900 block">
                Magic Mode
              </label>
              <p className="text-xs text-gray-500">
                Enable hidden trigger (Long press 'AC')
              </p>
            </div>
            <button
              onClick={() => setLocalSettings(prev => ({ ...prev, magicEnabled: !prev.magicEnabled }))}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSettings.magicEnabled ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSettings.magicEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Target Date */}
          <div className={`space-y-2 transition-opacity duration-200 ${localSettings.magicEnabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
            <label className="text-sm font-medium text-gray-700 block">
              Performance Date
            </label>
            <input
              type="date"
              value={localSettings.targetDate}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, targetDate: e.target.value }))}
              className="block w-full rounded-lg border-gray-300 border bg-gray-50 p-2.5 text-gray-900 focus:border-blue-500 focus:ring-blue-500 text-sm"
            />
            <p className="text-xs text-gray-500">
              The calculator will force the result to match this date (DDMMYYYY).
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end">
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save size={16} className="mr-2" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
