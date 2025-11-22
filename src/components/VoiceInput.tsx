import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, CheckCircle, AlertCircle, Edit2 } from 'lucide-react';

interface VoiceInputProps {
  onTranscriptionComplete: (text: string, extractedTopic: string) => void;
  isProcessing: boolean;
}

export function VoiceInput({ onTranscriptionComplete, isProcessing }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [extractedTopic, setExtractedTopic] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedTopic, setEditedTopic] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [browserSupported, setBrowserSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setBrowserSupported(false);
      setError('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    // Initialize Speech Recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPiece = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPiece + ' ';
          setConfidence(event.results[i][0].confidence);
        } else {
          interimTranscript += transcriptPiece;
        }
      }

      if (finalTranscript) {
        setTranscript(prev => prev + finalTranscript);
        
        // Extract topic from the transcript
        const topic = extractTopicFromSpeech(finalTranscript);
        if (topic) {
          setExtractedTopic(topic);
          setEditedTopic(topic);
        }

        // Reset timeout for auto-stop
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          stopListening();
        }, 3000); // Stop after 3 seconds of silence
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      
      if (event.error === 'no-speech') {
        setError('No speech detected. Please try again.');
      } else if (event.error === 'audio-capture') {
        setError('Microphone access denied. Please enable microphone permissions.');
      } else if (event.error === 'not-allowed') {
        setError('Microphone access not allowed. Please grant permission in your browser settings.');
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const extractTopicFromSpeech = (text: string): string => {
    const lowerText = text.toLowerCase().trim();
    
    // Pattern 1: "please explain [topic]"
    let match = lowerText.match(/please\s+explain\s+(.+)/i);
    if (match) return match[1].trim();
    
    // Pattern 2: "explain [topic]"
    match = lowerText.match(/explain\s+(.+)/i);
    if (match) return match[1].trim();
    
    // Pattern 3: "tell me about [topic]"
    match = lowerText.match(/tell\s+me\s+about\s+(.+)/i);
    if (match) return match[1].trim();
    
    // Pattern 4: "what is [topic]"
    match = lowerText.match(/what\s+is\s+(.+)/i);
    if (match) return match[1].trim();
    
    // Pattern 5: "describe [topic]"
    match = lowerText.match(/describe\s+(.+)/i);
    if (match) return match[1].trim();
    
    // Pattern 6: "[topic] explanation"
    match = lowerText.match(/(.+)\s+explanation/i);
    if (match) return match[1].trim();
    
    // If no pattern matches, return the whole text
    return text.trim();
  };

  const startListening = () => {
    if (!browserSupported || !recognitionRef.current) {
      return;
    }

    setError(null);
    setTranscript('');
    setExtractedTopic('');
    setEditedTopic('');
    setIsEditing(false);
    setConfidence(0);

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err: any) {
      if (err.name === 'InvalidStateError') {
        // Recognition is already running, stop and restart
        recognitionRef.current.stop();
        setTimeout(() => {
          recognitionRef.current.start();
          setIsListening(true);
        }, 100);
      } else {
        setError('Failed to start speech recognition');
        console.error(err);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleSubmit = () => {
    const topicToUse = isEditing ? editedTopic : extractedTopic;
    
    if (!topicToUse.trim()) {
      setError('Please provide a topic to explain');
      return;
    }

    // Create a formatted request text
    const formattedText = `Please explain: ${topicToUse}`;
    onTranscriptionComplete(formattedText, topicToUse);
  };

  const handleEditTopic = () => {
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    setExtractedTopic(editedTopic);
  };

  if (!browserSupported) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-800">Browser Not Supported</h3>
            <p className="text-sm text-red-600 mt-1">
              Speech recognition requires Chrome, Edge, or Safari browser. 
              Please switch to a supported browser to use voice input.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Recording Interface */}
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={isProcessing}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
            isListening
              ? 'bg-red-500 hover:bg-red-600 animate-pulse'
              : 'bg-blue-500 hover:bg-blue-600'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''} shadow-lg`}
        >
          {isListening ? (
            <MicOff className="w-10 h-10 text-white" />
          ) : (
            <Mic className="w-10 h-10 text-white" />
          )}
        </button>

        <div className="mt-4 text-center">
          {isListening ? (
            <div>
              <p className="text-lg font-semibold text-blue-800">Listening...</p>
              <p className="text-sm text-blue-600 mt-1">Speak now. Say "Please explain [topic]"</p>
            </div>
          ) : transcript ? (
            <div>
              <p className="text-lg font-semibold text-green-800 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Recording Complete
              </p>
              {confidence > 0 && (
                <p className="text-xs text-blue-600 mt-1">
                  Confidence: {(confidence * 100).toFixed(0)}%
                </p>
              )}
            </div>
          ) : (
            <div>
              <p className="text-lg font-semibold text-slate-700">Ready to Listen</p>
              <p className="text-sm text-slate-600 mt-1">Click the microphone to start</p>
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center text-red-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Transcript Display */}
      {transcript && (
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h4 className="font-semibold text-slate-800 mb-2">Transcription:</h4>
          <p className="text-slate-700 text-sm italic">"{transcript}"</p>
        </div>
      )}

      {/* Extracted Topic Display */}
      {extractedTopic && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                <h4 className="font-semibold text-green-800">Topic Detected:</h4>
              </div>
              
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editedTopic}
                    onChange={(e) => setEditedTopic(e.target.value)}
                    className="w-full p-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Edit the topic..."
                    autoFocus
                  />
                  <button
                    onClick={handleSaveEdit}
                    className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <p className="text-lg font-medium text-green-900">"{extractedTopic}"</p>
                  <button
                    onClick={handleEditTopic}
                    className="text-sm text-green-700 hover:text-green-800 flex items-center ml-4"
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          {!isEditing && (
            <button
              onClick={handleSubmit}
              disabled={isProcessing}
              className="mt-4 w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                'Generate Video Overview'
              )}
            </button>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-800 mb-2">Voice Commands:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• "Please explain artificial intelligence"</li>
          <li>• "Explain climate change to me"</li>
          <li>• "Tell me about quantum computing"</li>
          <li>• "What is blockchain technology"</li>
          <li>• "Describe machine learning"</li>
        </ul>
        <p className="text-xs text-blue-600 mt-3">
          <strong>Tip:</strong> Speak clearly and pause briefly after stating your topic.
        </p>
      </div>
    </div>
  );
}
