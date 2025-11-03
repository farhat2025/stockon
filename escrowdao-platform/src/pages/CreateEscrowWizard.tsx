import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEscrow } from '../hooks/useEscrow';
import toast from 'react-hot-toast';
import { CreateEscrowData } from '../types';

const CreateEscrowWizard: React.FC = () => {
  const navigate = useNavigate();
  const { createEscrow } = useEscrow();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<CreateEscrowData>({
    receiver_address: '',
    amount: 0,
    token: 'USDT',
    description: '',
    duration_days: 7,
    require_dao_approval: false,
    conditions: [],
  });

  const [newCondition, setNewCondition] = useState('');

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.receiver_address) {
          toast.error('Please enter receiver address');
          return false;
        }
        if (!formData.receiver_address.match(/^0x[a-fA-F0-9]{40}$/)) {
          toast.error('Invalid Ethereum address');
          return false;
        }
        if (formData.amount <= 0) {
          toast.error('Amount must be greater than 0');
          return false;
        }
        return true;
      case 2:
        return true; // Conditions are optional
      case 3:
        return true; // Review step
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const escrow = await createEscrow(formData);
      toast.success('Escrow created successfully!');
      navigate(`/escrow/${escrow.id}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create escrow');
    } finally {
      setLoading(false);
    }
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setFormData(prev => ({
        ...prev,
        conditions: [...(prev.conditions || []), newCondition.trim()],
      }));
      setNewCondition('');
    }
  };

  const removeCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions?.filter((_, i) => i !== index) || [],
    }));
  };

  const renderStepIndicator = () => {
    const steps = [
      { num: 1, title: 'Basic Info' },
      { num: 2, title: 'Conditions' },
      { num: 3, title: 'Review' },
      { num: 4, title: 'Confirm' },
    ];

    return (
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.num}>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  currentStep >= step.num
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {step.num}
              </div>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">{step.title}</div>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4 ${
                  currentStep > step.num ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Basic Information</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Receiver Address *
        </label>
        <input
          type="text"
          value={formData.receiver_address}
          onChange={(e) => setFormData({ ...formData, receiver_address: e.target.value })}
          placeholder="0x..."
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount *
          </label>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Token
          </label>
          <select
            value={formData.token}
            onChange={(e) => setFormData({ ...formData, token: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="USDT">USDT</option>
            <option value="USDC">USDC</option>
            <option value="DAI">DAI</option>
            <option value="ETH">ETH</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Duration (days)
        </label>
        <input
          type="number"
          value={formData.duration_days}
          onChange={(e) => setFormData({ ...formData, duration_days: Number(e.target.value) })}
          min="1"
          max="365"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description (optional)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="What is this escrow for?"
          rows={4}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Conditions & Requirements</h2>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          Add specific conditions that must be met before funds can be released. These will be visible to all parties.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Condition
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCondition}
            onChange={(e) => setNewCondition(e.target.value)}
            placeholder="Enter condition..."
            onKeyPress={(e) => e.key === 'Enter' && addCondition()}
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addCondition}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {formData.conditions && formData.conditions.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium text-gray-900">Conditions ({formData.conditions.length})</h3>
          {formData.conditions.map((condition, index) => (
            <div
              key={index}
              className="flex items-start justify-between bg-gray-50 p-4 rounded-lg border border-gray-200"
            >
              <div className="flex-1">
                <p className="text-gray-900">{condition}</p>
              </div>
              <button
                onClick={() => removeCondition(index)}
                className="ml-4 text-red-600 hover:text-red-700 font-medium"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.require_dao_approval}
            onChange={(e) => setFormData({ ...formData, require_dao_approval: e.target.checked })}
            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-900 font-medium">Require DAO Approval</span>
        </label>
        <p className="text-sm text-gray-600 ml-8 mt-1">
          If enabled, funds cannot be released without DAO governance approval
        </p>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Review Escrow Details</h2>

      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <div className="flex justify-between py-3 border-b border-gray-200">
          <span className="text-gray-600">Receiver Address:</span>
          <span className="font-medium text-gray-900">{formData.receiver_address}</span>
        </div>
        <div className="flex justify-between py-3 border-b border-gray-200">
          <span className="text-gray-600">Amount:</span>
          <span className="font-medium text-gray-900">{formData.amount} {formData.token}</span>
        </div>
        <div className="flex justify-between py-3 border-b border-gray-200">
          <span className="text-gray-600">Duration:</span>
          <span className="font-medium text-gray-900">{formData.duration_days} days</span>
        </div>
        <div className="flex justify-between py-3 border-b border-gray-200">
          <span className="text-gray-600">DAO Approval:</span>
          <span className="font-medium text-gray-900">
            {formData.require_dao_approval ? 'Required' : 'Not Required'}
          </span>
        </div>
        {formData.description && (
          <div className="py-3 border-b border-gray-200">
            <span className="text-gray-600 block mb-2">Description:</span>
            <span className="text-gray-900">{formData.description}</span>
          </div>
        )}
        {formData.conditions && formData.conditions.length > 0 && (
          <div className="py-3">
            <span className="text-gray-600 block mb-2">Conditions ({formData.conditions.length}):</span>
            <ul className="list-disc list-inside space-y-1">
              {formData.conditions.map((condition, index) => (
                <li key={index} className="text-gray-900">{condition}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>Warning:</strong> Once created, the escrow cannot be cancelled without mutual agreement or dispute resolution.
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Estimated Fees</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Platform Fee (0.5%):</span>
            <span className="text-gray-900">{(formData.amount * 0.005).toFixed(4)} {formData.token}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Gas Fee (est.):</span>
            <span className="text-gray-900">~0.002 MATIC</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6 text-center">
      {loading ? (
        <>
          <div className="py-12">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Creating Escrow...</h2>
            <p className="text-gray-600">Please wait while we process your transaction</p>
            <div className="mt-8 space-y-3 text-left max-w-md mx-auto">
              <div className="flex items-center text-sm">
                <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                <span className="text-gray-700">Connecting to blockchain...</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                <span className="text-gray-700">Creating escrow record...</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-2 h-2 bg-gray-400 rounded-full mr-3"></div>
                <span className="text-gray-500">Waiting for confirmation...</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="py-12">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to Create Escrow</h2>
            <p className="text-gray-600 mb-8">
              Review all details and click confirm to create your escrow
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-left max-w-md mx-auto mb-8">
              <h3 className="font-semibold text-blue-900 mb-2">What happens next?</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>1. MetaMask will request transaction approval</li>
                <li>2. Smart contract will lock your funds securely</li>
                <li>3. Receiver will be notified about the escrow</li>
                <li>4. Funds will be held until conditions are met</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {renderStepIndicator()}

          <div className="min-h-[400px]">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => currentStep === 1 ? navigate('/dashboard') : handlePrevious()}
              disabled={loading}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </button>
            {currentStep < 4 ? (
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Confirm & Create'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateEscrowWizard;
