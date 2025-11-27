import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { BudgetTable } from './components/BudgetTable';
import { BudgetChart } from './components/BudgetChart';
import { analyzeBudgetDocument } from './services/geminiService';
import { AnalyzedBudget, AnalysisResult, AppState, BudgetData } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [threshold, setThreshold] = useState<number>(75); 
  const [rawData, setRawData] = useState<BudgetData[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const calculateAnalysis = (data: BudgetData[], efficiencyThreshold: number): AnalysisResult => {
    let totalAllocated = 0;
    let totalSpent = 0;

    const analyzedItems: AnalyzedBudget[] = data.map(item => {
      totalAllocated += item.budget_allocated;
      totalSpent += item.budget_spent;
      const percentage = (item.budget_spent / item.budget_allocated) * 100;
      
      const isEfficient = percentage <= efficiencyThreshold;

      // Calculate Remaining Budget before hitting the Threshold
      const maxSpendAllowed = (item.budget_allocated * efficiencyThreshold) / 100;
      const remainingToThreshold = maxSpendAllowed - item.budget_spent;

      // Generate Analysis / Recommendation Text
      let suggestion = "";
      if (percentage > efficiencyThreshold) {
        suggestion = `⚠️ เกินเกณฑ์ ${efficiencyThreshold}%: เกินเป้าหมายไป ${Math.abs(remainingToThreshold).toLocaleString(undefined, {maximumFractionDigits: 0})} บาท ควรทบทวนรายการตัดลดทันที`;
      } else if (percentage > (efficiencyThreshold - 10)) {
        suggestion = `📊 เฝ้าระวังสูงสุด: ใกล้เต็มเพดานเกณฑ์วัด เหลือวงเงินให้ใช้ได้อีกเพียง ${remainingToThreshold.toLocaleString(undefined, {maximumFractionDigits: 0})} บาท ก่อนจะตกเกณฑ์`;
      } else if (percentage > (efficiencyThreshold - 25)) {
         suggestion = `🟡 จับตาดู: สถานะปานกลาง มีวงเงิน Buffer เหลือ ${remainingToThreshold.toLocaleString(undefined, {maximumFractionDigits: 0})} บาท`;
      } else {
        suggestion = `✅ ปลอดภัย: ควบคุมงบได้ดีมาก ยังมีช่องว่างให้บริหารจัดการได้อีกเยอะ`;
      }

      return {
        ...item,
        percentage_spent: percentage,
        is_efficient: isEfficient,
        analysis_suggestion: suggestion,
        remaining_to_threshold: remainingToThreshold
      };
    });

    return {
      items: analyzedItems,
      total_allocated: totalAllocated,
      total_spent: totalSpent,
      total_saved: totalAllocated - totalSpent,
      average_percentage: totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0
    };
  };

  useEffect(() => {
    if (rawData.length > 0) {
      const result = calculateAnalysis(rawData, threshold);
      setAnalysisResult(result);
    }
  }, [threshold, rawData]);

  const handleFileSelect = async (file: File) => {
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);
    setRawData([]);
    setAnalysisResult(null);

    try {
      const data = await analyzeBudgetDocument(file);
      setRawData(data);
      const result = calculateAnalysis(data, threshold);
      setAnalysisResult(result);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "เกิดข้อผิดพลาดในการวิเคราะห์ข้อมูล");
      setAppState(AppState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="bg-blue-600 p-2 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
             </div>
             <div>
                <h1 className="text-xl font-bold text-gray-900">Budget Analysis System</h1>
                <p className="text-xs text-gray-500">ระบบวิเคราะห์ประสิทธิภาพการใช้งบประมาณ</p>
             </div>
          </div>
          {appState === AppState.SUCCESS && (
             <button 
                onClick={() => setAppState(AppState.IDLE)} 
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
             >
                วิเคราะห์ไฟล์ใหม่
             </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* State: IDLE / LOADING / ERROR */}
        {(appState === AppState.IDLE || appState === AppState.ANALYZING || appState === AppState.ERROR) && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
            <div className="text-center mb-8 max-w-2xl">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">อัปโหลดเอกสารงบประมาณ</h2>
              <p className="text-gray-600 text-lg">
                ระบบจะใช้ AI (Gemini 2.5 Flash) ดึงข้อมูลจากไฟล์ PDF หรือรูปภาพตารางงบประมาณของคุณ 
                และวิเคราะห์ความคุ้มค่าโดยอัตโนมัติ
              </p>
            </div>
            
            <FileUpload 
              onFileSelect={handleFileSelect} 
              isLoading={appState === AppState.ANALYZING} 
            />

            {appState === AppState.ERROR && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center max-w-lg mx-auto">
                 <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                 </svg>
                 <span>{errorMsg}</span>
              </div>
            )}
          </div>
        )}

        {/* State: SUCCESS (Dashboard) */}
        {appState === AppState.SUCCESS && analysisResult && (
          <div className="space-y-8 animate-fade-in-up">
            
            {/* Control Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-gray-800">ผลการวิเคราะห์</h2>
              <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                <label htmlFor="threshold" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                   เกณฑ์วัดความประหยัด (%):
                </label>
                <input
                  type="number"
                  id="threshold"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-20 px-2 py-1 text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-center"
                />
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">งบประมาณทั้งหมด</p>
                  <p className="text-2xl font-bold text-blue-600">{analysisResult.total_allocated.toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-1">บาท</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">เบิกจ่ายจริง</p>
                  <p className="text-2xl font-bold text-purple-600">{analysisResult.total_spent.toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-1">บาท</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">คงเหลือ</p>
                  <p className="text-2xl font-bold text-green-600">{analysisResult.total_saved.toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-1">บาท</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-sm text-gray-500 mb-1">อัตราการเบิกจ่ายเฉลี่ย</p>
                  <div className="flex items-end gap-2">
                    <p className={`text-2xl font-bold ${analysisResult.average_percentage <= threshold ? 'text-green-600' : 'text-red-500'}`}>
                       {analysisResult.average_percentage.toFixed(2)}%
                    </p>
                    <p className="text-xs text-gray-400 mb-1 pb-0.5">
                       {analysisResult.average_percentage <= threshold ? '(ผ่านเกณฑ์)' : '(เกินเกณฑ์)'}
                    </p>
                  </div>
               </div>
            </div>

            {/* Analysis Table with Recommendations */}
            <div className="space-y-4">
               <h3 className="text-lg font-semibold text-gray-700">รายละเอียดรายหน่วยงาน & บทวิเคราะห์</h3>
               <BudgetTable data={analysisResult.items} />
            </div>

             {/* Chart */}
             <BudgetChart data={analysisResult.items} />
          </div>
        )}

      </main>
    </div>
  );
}

export default App;