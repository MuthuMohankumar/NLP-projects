import React from 'react';

interface ConsentFormProps {
  onConsentChange: (consent: boolean) => void;
  isAdult: boolean;
  onParentalConsentChange?: (consent: boolean) => void;
}

const ConsentForm: React.FC<ConsentFormProps> = ({ 
    onConsentChange, 
    isAdult, 
    onParentalConsentChange 
}) => {
  return (
    <div className="space-y-6 text-left bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="prose prose-sm text-slate-600 max-h-60 overflow-y-auto pr-2">
        <h3 className="text-lg font-bold text-slate-900 mb-2">Participation Consent</h3>
        <p>
          You are invited to participate in a voice data collection project aimed at improving speech recognition technology for diverse languages and accents.
        </p>
        <p><strong>Data Usage:</strong> The audio recordings you provide will be stored on a secure server and used for research and development of AI models. The data may be shared with academic partners.</p>
        <p><strong>Privacy:</strong> No personally identifiable information (PII) beyond what is voluntarily provided will be linked to your audio files.</p>
        <p><strong>Voluntary Participation:</strong> Your participation is completely voluntary. You may stop at any time.</p>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-100">
        <label className="flex items-start gap-3 cursor-pointer">
          <input 
            type="checkbox" 
            className="mt-1 w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" 
            onChange={(e) => onConsentChange(e.target.checked)}
          />
          <span className="text-sm text-slate-800 font-medium">
            I have read and understood the terms above and agree to participate.
          </span>
        </label>

        {!isAdult && onParentalConsentChange && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              className="mt-1 w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              onChange={(e) => onParentalConsentChange(e.target.checked)}
            />
            <span className="text-sm text-slate-800 font-medium">
              I am the parent/guardian of the participant and I consent to their participation.
            </span>
          </label>
        )}
      </div>
    </div>
  );
};

export default ConsentForm;
