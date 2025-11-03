// DeveloperJourney_Step5.tsx
import React, { useState } from 'react';

interface PaymentMilestone {
  id: string;
  name: string;
  amount: number;
  status: 'LOCKED' | 'PENDING_REVIEW' | 'APPROVED' | 'PAID';
  submittedDate?: string;
  approvedDate?: string;
  paidDate?: string;
  transactionHash?: string;
  vestingSchedule?: {
    immediate: number;
    month1: number;
    month2: number;
  };
}

const DeveloperJourneyStep5: React.FC = () => {
  const [selectedMilestone, setSelectedMilestone] = useState<PaymentMilestone | null>(null);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);

  const projectInfo = {
    name: 'API Integration Agent',
    totalReward: 5000,
    earned: 3000,
    vesting: 500,
    available: 2500
  };

  const milestones: PaymentMilestone[] = [
    {
      id: 'm1',
      name: 'إعداد البنية التحتية للـ API',
      amount: 1500,
      status: 'PAID',
      submittedDate: '2024-03-05',
      approvedDate: '2024-03-06',
      paidDate: '2024-03-06',
      transactionHash: '0x7f3a2b1c8d9e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a',
      vestingSchedule: {
        immediate: 750,
        month1: 375,
        month2: 375
      }
    },
    {
      id: 'm2',
      name: 'تكامل Stripe API',
      amount: 1500,
      status: 'PENDING_REVIEW',
      submittedDate: '2024-03-12',
      vestingSchedule: {
        immediate: 750,
        month1: 375,
        month2: 375
      }
    },
    {
      id: 'm3',
      name: 'تكامل Shopify API',
      amount: 2000,
      status: 'LOCKED',
      vestingSchedule: {
        immediate: 1000,
        month1: 500,
        month2: 500
      }
    }
  ];

  const paymentHistory = [
    {
      date: '2024-03-06',
      description: 'إعداد البنية التحتية للـ API - دفعة فورية',
      amount: 750,
      type: 'MILESTONE',
      status: 'COMPLETED',
      txHash: '0x7f3a2b1c...'
    },
    {
      date: '2024-04-06',
      description: 'إعداد البنية التحتية للـ API - دفعة شهر 1',
      amount: 375,
      type: 'VESTING',
      status: 'PENDING',
      txHash: null
    },
    {
      date: '2024-05-06',
      description: 'إعداد البنية التحتية للـ API - دفعة شهر 2',
      amount: 375,
      type: 'VESTING',
      status: 'PENDING',
      txHash: null
    }
  ];

  const getStatusColor = (status: string) => {
    const colors = {
      LOCKED: 'bg-slate-100 text-slate-700',
      PENDING_REVIEW: 'bg-blue-100 text-blue-700',
      APPROVED: 'bg-green-100 text-green-700',
      PAID: 'bg-green-100 text-green-700'
    };
    return colors[status as keyof typeof colors];
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      LOCKED: '🔒',
      PENDING_REVIEW: '👀',
      APPROVED: '✅',
      PAID: '💰'
    };
    return icons[status as keyof typeof icons];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-slate-100">
      
      {/* Progress */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-green-600">المرحلة 5 من 6</span>
            <span className="text-sm text-slate-600">المراجعة والدفع</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full" style={{ width: '83%' }}></div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold mb-4">💰 الأرباح والمدفوعات</h1>
          <p className="text-xl text-green-100 mb-8">
            تتبع أرباحك وجدول المدفوعات
          </p>

          {/* Earnings Summary */}
          <div className="grid grid-cols-4 gap-6">
            <div className="bg-white bg-opacity-20 rounded-xl p-6">
              <div className="text-white text-opacity-80 text-sm mb-2">إجمالي المكافأة</div>
              <div className="text-4xl font-bold mb-1">{projectInfo.totalReward.toLocaleString()}</div>
              <div className="text-green-100 text-sm">STOCKON</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-xl p-6">
              <div className="text-white text-opacity-80 text-sm mb-2">المكتسب حتى الآن</div>
              <div className="text-4xl font-bold mb-1">{projectInfo.earned.toLocaleString()}</div>
              <div className="text-green-100 text-sm">{Math.round(projectInfo.earned / projectInfo.totalReward * 100)}% من الكل</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-xl p-6">
              <div className="text-white text-opacity-80 text-sm mb-2">متاح للسحب</div>
              <div className="text-4xl font-bold mb-1">{projectInfo.available.toLocaleString()}</div>
              <div className="text-green-100 text-sm">جاهز الآن</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-xl p-6">
              <div className="text-white text-opacity-80 text-sm mb-2">قيد التجميد (Vesting)</div>
              <div className="text-4xl font-bold mb-1">{projectInfo.vesting.toLocaleString()}</div>
              <div className="text-green-100 text-sm">سيتم صرفه قريبًا</div>
            </div>
          </div>

          {/* Withdraw Button */}
          <div className="mt-8">
            <button 
              onClick={() => setShowPaymentDetails(true)}
              className="px-8 py-4 bg-white text-green-600 rounded-xl font-bold hover:bg-green-50 transition-all shadow-lg"
            >
              💸 سحب {projectInfo.available.toLocaleString()} STOCKON
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Milestones Status */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">حالة المراحل والمدفوعات</h2>
          <div className="space-y-6">
            {milestones.map(milestone => (
              <div
                key={milestone.id}
                className={`bg-slate-50 rounded-xl p-6 border-2 ${
                  milestone.status === 'PAID' ? 'border-green-200' :
                  milestone.status === 'APPROVED' ? 'border-green-200' :
                  milestone.status === 'PENDING_REVIEW' ? 'border-blue-200' :
                  'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-slate-900">{milestone.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(milestone.status)}`}>
                        {getStatusIcon(milestone.status)} {
                          milestone.status === 'LOCKED' ? 'مقفل' :
                          milestone.status === 'PENDING_REVIEW' ? 'قيد المراجعة' :
                          milestone.status === 'APPROVED' ? 'تمت الموافقة' :
                          'تم الدفع'
                        }
                      </span>
                    </div>

                    {/* Timeline */}
                    {milestone.submittedDate && (
                      <div className="flex items-center gap-4 text-sm text-slate-600 mb-4">
                        <span className="flex items-center gap-2">
                          <span>📅</span>
                          <span>تم التقديم: {milestone.submittedDate}</span>
                        </span>
                        {milestone.approvedDate && (
                          <>
                            <span>→</span>
                            <span className="flex items-center gap-2">
                              <span>✅</span>
                              <span>تمت الموافقة: {milestone.approvedDate}</span>
                            </span>
                          </>
                        )}
                        {milestone.paidDate && (
                          <>
                            <span>→</span>
                            <span className="flex items-center gap-2">
                              <span>💰</span>
                              <span>تم الدفع: {milestone.paidDate}</span>
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    {/* Vesting Schedule */}
                    {milestone.vestingSchedule && (
                      <div className="bg-white rounded-lg p-4">
                        <div className="font-bold text-slate-900 mb-3">جدول الدفع:</div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <div className="text-xs text-slate-600 mb-1">فوري (50%)</div>
                            <div className="text-lg font-bold text-green-600">
                              {milestone.vestingSchedule.immediate.toLocaleString()} STOCKON
                            </div>
                            {milestone.status === 'PAID' && (
                              <div className="text-xs text-green-600 mt-1">✓ تم الدفع</div>
                            )}
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">بعد 30 يوم (25%)</div>
                            <div className="text-lg font-bold text-orange-600">
                              {milestone.vestingSchedule.month1.toLocaleString()} STOCKON
                            </div>
                            {milestone.status === 'PAID' && (
                              <div className="text-xs text-slate-500 mt-1">⏳ قيد الانتظار</div>
                            )}
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">بعد 60 يوم (25%)</div>
                            <div className="text-lg font-bold text-orange-600">
                              {milestone.vestingSchedule.month2.toLocaleString()} STOCKON
                            </div>
                            {milestone.status === 'PAID' && (
                              <div className="text-xs text-slate-500 mt-1">⏳ قيد الانتظار</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Amount Badge */}
                  <div className="text-right ml-6">
                    <div className="text-3xl font-bold text-green-600 mb-1">
                      {milestone.amount.toLocaleString()}
                    </div>
                    <div className="text-sm text-slate-600">STOCKON</div>
                  </div>
                </div>

                {/* Transaction Hash */}
                {milestone.transactionHash && (
                  <div className="mt-4 bg-slate-100 rounded-lg p-3">
                    <div className="text-xs text-slate-600 mb-1">Transaction Hash:</div>
                    <div className="font-mono text-sm text-slate-900 break-all flex items-center gap-2">
                      <span>{milestone.transactionHash}</span>
                      <button className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition-colors">
                        نسخ
                      </button>
                      <a
                        href={`https://etherscan.io/tx/${milestone.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200 transition-colors"
                      >
                        عرض في Etherscan
                      </a>
                    </div>
                  </div>
                )}

                {/* Review Status */}
                {milestone.status === 'PENDING_REVIEW' && (
                  <div className="mt-4 bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">👀</div>
                      <div>
                        <h4 className="font-bold text-blue-900 mb-1">قيد المراجعة</h4>
                        <p className="text-sm text-blue-700 mb-3">
                          يراجع المؤسس عملك الآن. سيتم إعلامك فور الموافقة.
                        </p>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-blue-700">
                            <span className="text-blue-600">✓</span>
                            <span>Agent #11 (QA): جميع الاختبارات نجحت</span>
                          </div>
                          <div className="flex items-center gap-2 text-blue-700">
                            <span className="text-blue-600">⏳</span>
                            <span>في انتظار موافقة المؤسس</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">تاريخ المدفوعات</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b-2 border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">التاريخ</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">الوصف</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">النوع</th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-slate-700">المبلغ</th>
                  <th className="text-center py-4 px-6 text-sm font-semibold text-slate-700">الحالة</th>
                  <th className="text-center py-4 px-6 text-sm font-semibold text-slate-700">الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((payment, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 text-sm text-slate-600">{payment.date}</td>
                    <td className="py-4 px-6 text-sm text-slate-900">{payment.description}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        payment.type === 'MILESTONE' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {payment.type === 'MILESTONE' ? 'Milestone' : 'Vesting'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="text-lg font-bold text-green-600">
                        +{payment.amount.toLocaleString()}
                      </span>
                      <span className="text-sm text-slate-600 ml-1">STOCKON</span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        payment.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {payment.status === 'COMPLETED' ? '✓ مكتمل' : '⏳ قريبًا'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      {payment.txHash ? (
                        <a
                          href={`https://etherscan.io/tx/${payment.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          عرض TX
                        </a>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Smart Contract Info */}
        <div className="bg-gradient-to-br from-purple-50 to-white border-2 border-purple-200 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span>🤖</span> Agent #2 (Smart Contract Custodian)
          </h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-purple-900 mb-4">كيف تعمل المدفوعات؟</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    1
                  </div>
                  <div className="text-purple-700 text-sm">
                    عند موافقة المؤسس، يقوم Agent #2 بصرف 50% فورًا
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    2
                  </div>
                  <div className="text-purple-700 text-sm">
                    25% يتم صرفها تلقائيًا بعد 30 يوم
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    3
                  </div>
                  <div className="text-purple-700 text-sm">
                    25% الأخيرة تصرف بعد 60 يوم
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-purple-900 mb-4">لماذا Vesting؟</h3>
              <p className="text-purple-700 text-sm mb-4">
                جدول الـ Vesting يحمي جميع الأطراف ويضمن جودة العمل على المدى الطويل.
              </p>
              <div className="bg-white rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-purple-600 mb-1">العقد الذكي</div>
                    <div className="font-mono text-sm text-purple-900">0xABC...DEF</div>
                  </div>
                  <div>
                    <div className="text-xs text-purple-600 mb-1">الشبكة</div>
                    <div className="text-sm text-purple-900">Ethereum Mainnet</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Withdrawal Modal */}
      {showPaymentDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full">
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">سحب الأرباح</h2>
                  <p className="text-slate-600">اسحب {projectInfo.available.toLocaleString()} STOCKON إلى محفظتك</p>
                </div>
                <button
                  onClick={() => setShowPaymentDetails(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Withdrawal Details */}
              <div className="bg-slate-50 rounded-xl p-6 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-slate-600 mb-1">المبلغ المتاح</div>
                    <div className="text-2xl font-bold text-green-600">
                      {projectInfo.available.toLocaleString()} STOCKON
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-600 mb-1">القيمة المقدرة</div>
                    <div className="text-2xl font-bold text-slate-900">
                      ${(projectInfo.available * 2.5).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-600 mb-1">محفظتك</div>
                    <div className="text-sm font-mono text-slate-900">0x7B4a...F2d8</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-600 mb-1">رسوم الشبكة</div>
                    <div className="text-sm text-slate-900">~$5 (Gas fees)</div>
                  </div>
                </div>
              </div>

              {/* Confirmation */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-blue-700">
                  ⚡ سيتم إرسال التوكنات مباشرة إلى محفظتك خلال دقائق. العملية آمنة ومشفرة بواسطة Smart Contract.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => setShowPaymentDetails(false)}
                  className="flex-1 py-3 px-6 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors"
                >
                  إلغاء
                </button>
                <button className="flex-1 py-3 px-6 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors">
                  ✓ تأكيد السحب
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeveloperJourneyStep5;
