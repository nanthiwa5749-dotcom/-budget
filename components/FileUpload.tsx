import React, { useCallback } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <label
        htmlFor="file-upload"
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
          isLoading
            ? 'bg-gray-50 border-gray-300 opacity-50 cursor-not-allowed'
            : 'bg-white border-blue-300 hover:bg-blue-50 hover:border-blue-400 shadow-sm'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {isLoading ? (
            <div className="flex flex-col items-center animate-pulse">
              <svg className="w-10 h-10 mb-3 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mb-2 text-sm text-gray-500 font-semibold">กำลังวิเคราะห์ข้อมูล...</p>
              <p className="text-xs text-gray-400">Gemini 2.5 Flash กำลังทำงาน</p>
            </div>
          ) : (
            <>
              <svg className="w-10 h-10 mb-3 text-blue-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
              </svg>
              <p className="mb-2 text-lg text-gray-700 font-bold">คลิกเพื่ออัปโหลดเอกสาร</p>
              <p className="mb-2 text-sm text-gray-500">รองรับไฟล์ PDF หรือ รูปภาพ (JPG, PNG)</p>
              <p className="text-xs text-blue-400 font-medium bg-blue-50 px-3 py-1 rounded-full">AI-Powered Extraction</p>
            </>
          )}
        </div>
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          accept="image/*,.pdf"
          onChange={handleFileChange}
          disabled={isLoading}
        />
      </label>
    </div>
  );
};
