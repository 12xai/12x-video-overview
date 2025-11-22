import { useState, useEffect } from 'react';
import { Upload, Link as LinkIcon, FileText, Loader2, CheckCircle, AlertCircle, Download, Music, FileImage, Mic } from 'lucide-react';
import { supabase } from './lib/supabase';
import { VoiceInput } from './components/VoiceInput';

type InputType = 'text' | 'url' | 'file' | 'voice';

interface Configuration {
  style: 'informative' | 'neutral' | 'explanatory';
  tone: 'formal' | 'conversational' | 'educational';
  audience: 'general audience' | 'students' | 'professionals';
}

interface JobStatus {
  id: string;
  status: string;
  processing_stage: string;
  error_message?: string;
  output_urls?: {
    video?: string;
    audio?: string;
    slides?: string[]; // Always expect array, may be empty
  };
  created_at: string;
  updated_at: string;
}

function App() {
  const [inputType, setInputType] = useState<InputType>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [configuration, setConfiguration] = useState<Configuration>({
    style: 'informative',
    tone: 'conversational',
    audience: 'general audience'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentJob, setCurrentJob] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['text/plain', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a .txt or .pdf file');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    const timestamp = Date.now();
    const filePath = `${timestamp}-${file.name}`;
    
    const { error: uploadError } = await supabase.storage
      .from('input-files')
      .upload(filePath, file);

    if (uploadError) {
      throw new Error(`File upload failed: ${uploadError.message}`);
    }

    return filePath;
  };

  const handleVoiceTranscription = (formattedText: string, topic: string) => {
    setVoiceTranscript(formattedText);
    // Auto-trigger job creation after voice transcription
    createJobWithVoiceInput(formattedText);
  };

  const createJobWithVoiceInput = async (text: string) => {
    setIsProcessing(true);
    setError(null);
    setCurrentJob(null);

    try {
      const inputData = { text };

      const { data, error: functionError } = await supabase.functions.invoke('create-job', {
        body: {
          inputType: 'text',
          inputData,
          configuration
        }
      });

      if (functionError) {
        throw new Error(functionError.message);
      }

      if (data?.error) {
        throw new Error(data.error.message);
      }

      const jobId = data?.data?.jobId;
      if (!jobId) {
        throw new Error('Failed to create job');
      }

      // Start polling for status
      pollJobStatus(jobId);

    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setIsProcessing(false);
    }
  };

  const createJob = async () => {
    setIsProcessing(true);
    setError(null);
    setCurrentJob(null);

    try {
      let inputData: any;

      if (inputType === 'text') {
        if (!textInput.trim()) {
          throw new Error('Please enter some text');
        }
        inputData = { text: textInput };
      } else if (inputType === 'url') {
        if (!urlInput.trim()) {
          throw new Error('Please enter a URL');
        }
        if (!urlInput.match(/^https?:\/\/.+/)) {
          throw new Error('Please enter a valid URL starting with http:// or https://');
        }
        inputData = { url: urlInput };
      } else if (inputType === 'file') {
        if (!selectedFile) {
          throw new Error('Please select a file');
        }
        const filePath = await uploadFile(selectedFile);
        inputData = { filePath };
      } else if (inputType === 'voice') {
        // Voice input is handled separately by handleVoiceTranscription
        return;
      }

      const { data, error: functionError } = await supabase.functions.invoke('create-job', {
        body: {
          inputType,
          inputData,
          configuration
        }
      });

      if (functionError) {
        throw new Error(functionError.message);
      }

      if (data?.error) {
        throw new Error(data.error.message);
      }

      const jobId = data?.data?.jobId;
      if (!jobId) {
        throw new Error('Failed to create job');
      }

      // Start polling for status
      pollJobStatus(jobId);

    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setIsProcessing(false);
    }
  };

  const pollJobStatus = async (jobId: string) => {
    const poll = async () => {
      try {
        const { data, error: statusError } = await supabase.functions.invoke(
          'get-job-status',
          {
            body: { jobId }
          }
        );

        if (statusError) {
          throw new Error(statusError.message);
        }

        if (data?.error) {
          throw new Error(data.error.message);
        }

        const job = data?.data?.job;
        if (job) {
          setCurrentJob(job);

          if (job.status === 'completed' || job.status === 'failed') {
            setIsProcessing(false);
            return;
          }

          // Continue polling
          setTimeout(poll, 2000);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to get job status');
        setIsProcessing(false);
      }
    };

    poll();
  };

  // The backend returns output_urls directly - just ensure proper structure
  // No need to poll separately since get-job-status returns all outputs

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            12X Video Overview Tool
          </h1>
          <p className="text-xl text-blue-200">
            Transform your content into professional narrated video overviews
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Input Type Selection */}
          <div className="bg-slate-50 border-b border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Input Source</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => setInputType('text')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  inputType === 'text'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <FileText className={`w-8 h-8 mb-2 ${inputType === 'text' ? 'text-blue-500' : 'text-slate-400'}`} />
                <h3 className="font-semibold text-slate-800">Paste Text</h3>
                <p className="text-sm text-slate-600 mt-1">Enter or paste your content</p>
              </button>

              <button
                onClick={() => setInputType('url')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  inputType === 'url'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <LinkIcon className={`w-8 h-8 mb-2 ${inputType === 'url' ? 'text-blue-500' : 'text-slate-400'}`} />
                <h3 className="font-semibold text-slate-800">URL</h3>
                <p className="text-sm text-slate-600 mt-1">Fetch content from URL</p>
              </button>

              <button
                onClick={() => setInputType('file')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  inputType === 'file'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <Upload className={`w-8 h-8 mb-2 ${inputType === 'file' ? 'text-blue-500' : 'text-slate-400'}`} />
                <h3 className="font-semibold text-slate-800">Upload File</h3>
                <p className="text-sm text-slate-600 mt-1">TXT or PDF (max 50MB)</p>
              </button>

              <button
                onClick={() => setInputType('voice')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  inputType === 'voice'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <Mic className={`w-8 h-8 mb-2 ${inputType === 'voice' ? 'text-blue-500' : 'text-slate-400'}`} />
                <h3 className="font-semibold text-slate-800">Voice Input</h3>
                <p className="text-sm text-slate-600 mt-1">Speak your topic</p>
              </button>
            </div>
          </div>

          {/* Input Area */}
          <div className="p-6">
            {inputType === 'text' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Enter Your Content
                </label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="w-full h-64 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Paste your transcript, article, or any text content here..."
                />
              </div>
            )}

            {inputType === 'url' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Enter URL
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://example.com/article"
                />
              </div>
            )}

            {inputType === 'file' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Upload File
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".txt,.pdf"
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="w-12 h-12 text-slate-400 mb-4" />
                    {selectedFile ? (
                      <div>
                        <p className="text-lg font-medium text-slate-800">{selectedFile.name}</p>
                        <p className="text-sm text-slate-600">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-lg font-medium text-slate-800">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-slate-600">TXT or PDF (max 50MB)</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            )}

            {inputType === 'voice' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Voice Input - Speech to Clarity
                </label>
                <VoiceInput 
                  onTranscriptionComplete={handleVoiceTranscription}
                  isProcessing={isProcessing}
                />
                {voiceTranscript && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-slate-700">
                      <strong>Request:</strong> {voiceTranscript}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Configuration */}
          <div className="p-6 bg-slate-50 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Video Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Style
                </label>
                <select
                  value={configuration.style}
                  onChange={(e) => setConfiguration({ ...configuration, style: e.target.value as any })}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="informative">Informative</option>
                  <option value="neutral">Neutral</option>
                  <option value="explanatory">Explanatory</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tone
                </label>
                <select
                  value={configuration.tone}
                  onChange={(e) => setConfiguration({ ...configuration, tone: e.target.value as any })}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="formal">Formal</option>
                  <option value="conversational">Conversational</option>
                  <option value="educational">Educational</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Audience
                </label>
                <select
                  value={configuration.audience}
                  onChange={(e) => setConfiguration({ ...configuration, audience: e.target.value as any })}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="general audience">General Audience</option>
                  <option value="students">Students</option>
                  <option value="professionals">Professionals</option>
                </select>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-6 bg-red-50 border-t border-red-200">
              <div className="flex items-center text-red-800">
                <AlertCircle className="w-5 h-5 mr-2" />
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Job Status */}
          {currentJob && (
            <div className="p-6 bg-blue-50 border-t border-blue-200">
              <div className="flex items-start justify-between">
                <div className="w-full">
                  <h3 className="font-semibold text-slate-800 mb-2">Processing Status</h3>
                  <div className="flex items-center mb-2">
                    {currentJob.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    ) : currentJob.status === 'failed' ? (
                      <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                    ) : (
                      <Loader2 className="w-5 h-5 text-blue-500 mr-2 animate-spin" />
                    )}
                    <span className="font-medium text-slate-800">
                      {currentJob.status === 'queued' && 'Queued'}
                      {currentJob.status === 'processing' && `Processing: ${currentJob.processing_stage}`}
                      {currentJob.status === 'completed' && 'Completed'}
                      {currentJob.status === 'failed' && 'Failed'}
                    </span>
                  </div>
                  {currentJob.error_message && (
                    <p className="text-sm text-red-600">{currentJob.error_message}</p>
                  )}
                  {currentJob.status === 'processing' && currentJob.processing_stage === 'ready_for_tts' && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>Note:</strong> Text processing and script generation completed successfully! 
                        Audio generation and video composition require additional API keys (OpenAI for TTS, AWS Lambda for video).
                        Check BACKEND_STATUS.md for details.
                      </p>
                    </div>
                  )}

                  {/* Generated Outputs */}
                  {currentJob.output_urls && (
                    <div className="mt-4 space-y-3">
                      <h4 className="font-semibold text-slate-700 text-sm">Generated Outputs:</h4>
                      
                      {currentJob.output_urls.audio && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Music className="w-5 h-5 text-blue-500 mr-2" />
                              <span className="text-sm font-medium text-slate-700">Audio Narration</span>
                            </div>
                            <a
                              href={currentJob.output_urls.audio}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download
                            </a>
                          </div>
                          <audio controls className="w-full mt-3" src={currentJob.output_urls.audio}>
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      )}

                      {currentJob.output_urls?.slides && Array.isArray(currentJob.output_urls.slides) && currentJob.output_urls.slides.length > 0 && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="flex items-center mb-3">
                            <FileImage className="w-5 h-5 text-blue-500 mr-2" />
                            <span className="text-sm font-medium text-slate-700">
                              Slides ({currentJob.output_urls.slides.length})
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {currentJob.output_urls.slides.map((slideUrl, idx) => (
                              <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden hover:border-blue-400 transition-colors">
                                <iframe
                                  src={slideUrl}
                                  title={`Slide ${idx + 1}`}
                                  className="w-full aspect-video bg-slate-900"
                                  style={{ pointerEvents: 'none' }}
                                />
                                <a
                                  href={slideUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block p-2 bg-slate-50 text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                  View Slide {idx + 1}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentJob.output_urls.video && (
                        <div className="bg-white p-4 rounded-lg border border-green-200">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center">
                              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                              <span className="text-sm font-medium text-slate-700">Final Video</span>
                            </div>
                            <a
                              href={currentJob.output_urls.video}
                              download
                              className="flex items-center text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download Video
                            </a>
                          </div>
                          <video controls className="w-full rounded" src={currentJob.output_urls.video}>
                            Your browser does not support the video element.
                          </video>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          {inputType !== 'voice' && (
            <div className="p-6 border-t border-slate-200">
              <button
                onClick={createJob}
                disabled={isProcessing}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Generate Video Overview
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="mt-8 text-center text-blue-200 text-sm">
          <p>Adaptive video length: 3-10 minutes based on content complexity</p>
          <p className="mt-2">Rate limit: 10 jobs per day</p>
        </div>
      </div>
    </div>
  );
}

export default App;
