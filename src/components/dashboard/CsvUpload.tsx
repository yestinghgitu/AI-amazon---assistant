"use client";

import React, { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

import api from '@/lib/api';

export default function CsvUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        setStatus('error');
        setMessage('Please select a valid CSV file');
        return;
      }
      setFile(selectedFile);
      setStatus('idle');
      setMessage('');
      setUploadProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setStatus('idle');
    setUploadProgress(0);
    setMessage('Uploading large dataset to AI engine...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/dashboard/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 300000, // 5 minute timeout for 100MB+ files
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
            if (percentCompleted === 100) {
              setMessage('Server parsing data stream...');
            }
          }
        }
      });

      if (response.status === 200) {
        setStatus('success');
        setMessage(response.data.message || 'Processing complete. Data ingested.');
        setFile(null);
        // Reload after success to refresh charts
        setTimeout(() => window.location.reload(), 2000);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      setStatus('error');
      
      const serverMsg = error.response?.data?.error || error.response?.data?.message;
      if (error.response?.status === 413) {
        setMessage('File is too large (Maximum 200MB limit exceeded)');
      } else {
        setMessage(serverMsg || 'Failed to connect to backend server');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="rounded-2xl border border-border bg-card/20 p-6 backdrop-blur-sm transition-all hover:bg-card/30">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Upload Sales CSV</h3>
          <p className="text-sm text-muted-foreground">Import your business data for AI analysis</p>
        </div>
        <div className="p-2 rounded-full bg-blue-500/10 text-blue-500">
          <Upload className="h-5 w-5" />
        </div>
      </div>

      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors hover:border-blue-500/50 hover:bg-blue-500/5"
        >
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">Click to select or drag and drop</p>
          <p className="text-xs text-muted-foreground mt-1">Accepts only .csv files</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".csv" 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="bg-muted/50 rounded-xl p-4 flex items-center justify-between mb-4 border border-border">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-500">
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground truncate max-w-[200px]">{file.name}</span>
              <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>
            </div>
          </div>
          <button 
            onClick={removeFile}
            className="p-1 hover:bg-muted rounded-full text-muted-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {status !== 'idle' && (
        <div className={cn(
          "flex items-center space-x-2 p-3 rounded-lg mb-4 text-sm font-medium animate-in fade-in slide-in-from-top-2",
          status === 'success' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
        )}>
          {status === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{message}</span>
        </div>
      )}

        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isUploading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
              Uploading... {uploadProgress > 0 && `${uploadProgress}%`}
            </>
          ) : (
            'Process CSV Data'
          )}
        </button>
        
        {isUploading && uploadProgress > 0 && (
          <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden mt-3">
            <div 
              className="h-full bg-primary transition-all duration-300 ease-in-out" 
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}

      <div className="mt-4 flex items-center justify-center space-x-4 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
        <span className="flex items-center"><CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" /> Auto-mapping</span>
        <span className="flex items-center"><CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" /> AI Validation</span>
      </div>
    </div>
  );
}
