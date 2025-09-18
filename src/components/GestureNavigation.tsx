import { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, Settings, Home, Power, Activity, Hand, AlertCircle } from 'lucide-react';

// MediaPipe Types
interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

interface MediaPipeResults {
  multiHandLandmarks?: HandLandmark[][];
  image: HTMLVideoElement | HTMLImageElement;
}

interface HandsConfig {
  locateFile: (file: string) => string;
}

interface CameraConfig {
  onFrame: () => Promise<void>;
  width: number;
  height: number;
}

interface MediaPipeHands {
  new(config: HandsConfig): MediaPipeHands;
  setOptions(options: {
    maxNumHands: number;
    modelComplexity: number;
    minDetectionConfidence: number;
    minTrackingConfidence: number;
  }): Promise<void>;
  onResults(callback: (results: MediaPipeResults) => void): void;
  send(config: { image: HTMLVideoElement }): Promise<void>;
}

interface MediaPipeCamera {
  new(videoElement: HTMLVideoElement, config: CameraConfig): MediaPipeCamera;
  start(): Promise<void>;
}

declare global {
  interface Window {
    Hands: MediaPipeHands;
    Camera: any; // Camera type is provided by camera_utils.js
  }
}

// Add Camera type for TypeScript
type Camera = {
  start(): Promise<void>;
};

  // BroadcastChannel for cross-tab communication
const gestureChannel = new BroadcastChannel('gesture-control');

// Component Props and State Types
interface GestureNavigationProps {
  onNavigateToLanding?: () => void;
}

interface GestureState {
  isActive: boolean;
  currentGesture: string;
  confidence: number;
  isInitialized: boolean;
  error: string;
  isMediaPipeLoading: boolean;
  isControllingTab: boolean;  // Indicates if this tab is controlling gestures
  stats: {
    gesturesDetected: number;
    actionsExecuted: number;
    accuracy: number;
  };
}const initialGestureState: GestureState = {
  isActive: false,
  currentGesture: 'None',
  confidence: 0,
  isInitialized: false,
  error: '',
  isMediaPipeLoading: false,
  isControllingTab: false,
  stats: {
    gesturesDetected: 0,
    actionsExecuted: 0,
    accuracy: 0
  }
};

const GestureNavigation = ({ onNavigateToLanding }: GestureNavigationProps) => {
  // Refs for video and gesture recognition
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gestureRecognizerRef = useRef<MediaPipeHands | null>(null);
  const cameraRef = useRef<MediaPipeCamera | null>(null);
  const animationFrameRef = useRef<number>(0);

  // Combined state using the interface
  const [state, setState] = useState<GestureState>(initialGestureState);

  // Process video frame for gesture recognition
  const processFrame = useCallback(async () => {
    // We're now using MediaPipe's camera implementation
    console.log('MediaPipe camera is handling frame processing');
  }, []);

  // MediaPipe initialization
  const loadMediaPipe = async () => {
    try {
      setState(prev => ({ ...prev, isMediaPipeLoading: true, error: '' }));

      // Check if MediaPipe is already loaded
      if (window.Hands) {
        await initializeHandRecognition();
        return;
      }

      // Load MediaPipe Hands
      const handsScript = document.createElement('script');
      handsScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.min.js';
      handsScript.async = true;
      handsScript.crossOrigin = 'anonymous';

      // Load MediaPipe Camera
      const cameraScript = document.createElement('script');
      cameraScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3/camera_utils.js';
      cameraScript.async = true;
      cameraScript.crossOrigin = 'anonymous';

      await Promise.all([
        new Promise<void>((resolve, reject) => {
          handsScript.onload = () => resolve();
          handsScript.onerror = (e) => {
            console.error('MediaPipe Hands load error:', e);
            reject(new Error('Failed to load MediaPipe Hands'));
          };
          document.head.appendChild(handsScript);
        }),
        new Promise<void>((resolve, reject) => {
          cameraScript.onload = () => resolve();
          cameraScript.onerror = (e) => {
            console.error('MediaPipe Camera load error:', e);
            reject(new Error('Failed to load MediaPipe Camera'));
          };
          document.head.appendChild(cameraScript);
        })
      ]);

      // Wait a bit to ensure MediaPipe is fully loaded
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Initialize after successful load
      await initializeHandRecognition();
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to load MediaPipe';
      setState(prev => ({ ...prev, error, isMediaPipeLoading: false }));
      console.error('MediaPipe load error:', error);
    }
  };

  // Initialize hand recognition
  const initializeHandRecognition = async () => {
    if (!window.Hands) {
      console.error('MediaPipe Hands not available');
      throw new Error('MediaPipe Hands not loaded properly');
    }

    try {
      console.log('Initializing MediaPipe Hands...');
      const hands = new window.Hands({
        locateFile: (file: string) => {
          const url = `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`;
          console.log('Loading MediaPipe file:', url);
          return url;
        }
      });

      console.log('Setting MediaPipe options...');
      await hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,  // Use simpler model for better performance
        minDetectionConfidence: 0.6,  // Balanced detection confidence
        minTrackingConfidence: 0.4    // Lower tracking confidence for better continuity
      });

      hands.onResults((results: MediaPipeResults) => {
        console.log('Received MediaPipe results:', results.multiHandLandmarks ? 'Hand detected' : 'No hand detected');
        
        // Clear canvas
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            
            // Draw the camera feed on canvas for better visualization
            if (videoRef.current) {
              ctx.save();
              ctx.scale(-1, 1); // Mirror the image
              ctx.translate(-ctx.canvas.width, 0);
              ctx.drawImage(videoRef.current, 0, 0, ctx.canvas.width, ctx.canvas.height);
              ctx.restore();
            }
          }
        }

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          console.log('Hand landmarks detected:', results.multiHandLandmarks[0].length);
          const landmarks = results.multiHandLandmarks[0];
          const gesture = recognizeGestureFromLandmarks(landmarks);
          
          console.log('Recognized gesture:', gesture.name, 'with confidence:', gesture.confidence);
          
          setState(prev => ({
            ...prev,
            currentGesture: gesture.name,
            confidence: gesture.confidence,
            stats: {
              ...prev.stats,
              gesturesDetected: prev.stats.gesturesDetected + 1
            }
          }));

          // Draw hand landmarks and gesture feedback
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              drawHandLandmarks(landmarks, ctx);

              // Draw gesture name and confidence
              if (gesture.confidence > 70) {
                ctx.font = 'bold 24px Arial';
                ctx.fillStyle = `rgba(0, 255, 0, ${Math.min(1, gesture.confidence / 100)})`;
                ctx.textAlign = 'center';
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
                ctx.lineWidth = 2;
                const text = `${formatGestureName(gesture.name)} (${gesture.confidence.toFixed(0)}%)`;
                ctx.strokeText(text, ctx.canvas.width / 2, 50);
                ctx.fillText(text, ctx.canvas.width / 2, 50);
              }
            }
          }

          // Execute gesture actions when confidence is high enough
          if (gesture.confidence > 60) { // Lower threshold for better responsiveness
            console.log('Executing gesture action:', gesture.name);
            executeGestureAction(gesture.name);
          } else {
            console.log('Gesture confidence too low:', gesture.confidence);
          }
        } else {
          setState(prev => ({
            ...prev,
            currentGesture: 'None',
            confidence: 0
          }));
        }
      });

      gestureRecognizerRef.current = hands;

      // Initialize MediaPipe camera after hands are set up
      if (videoRef.current && window.Camera) {
        console.log('Initializing MediaPipe camera...');
        try {
          const camera = new window.Camera(videoRef.current, {
            onFrame: async () => {
              try {
                if (gestureRecognizerRef.current && state.isActive) {
                  await gestureRecognizerRef.current.send({ image: videoRef.current! });
                }
              } catch (error) {
                console.error('Frame processing error:', error);
                // Only reset on fatal errors
                if (error instanceof Error && 
                    (error.message.includes('permission') || error.message.includes('terminated'))) {
                  stopGestureRecognition();
                }
              }
            },
            width: 640,
            height: 480
          });
          
          await camera.start();
          cameraRef.current = camera;
          console.log('MediaPipe camera started successfully');
        } catch (error) {
          console.error('Failed to initialize MediaPipe camera:', error);
          throw new Error('Camera initialization failed');
        }
      } else {
        console.error('Video ref or Camera not available');
      }

      setState(prev => ({ ...prev, isInitialized: true, isMediaPipeLoading: false }));
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to initialize hand recognition';
      setState(prev => ({ ...prev, error, isMediaPipeLoading: false }));
    }
  };

  // Draw hand landmarks on canvas
  const drawHandLandmarks = (landmarks: HandLandmark[], ctx: CanvasRenderingContext2D) => {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    // Hand landmark connections
    const connections = [
      // Thumb
      [0, 1], [1, 2], [2, 3], [3, 4],
      // Index finger
      [0, 5], [5, 6], [6, 7], [7, 8],
      // Middle finger
      [5, 9], [9, 10], [10, 11], [11, 12],
      // Ring finger
      [9, 13], [13, 14], [14, 15], [15, 16],
      // Pinky
      [13, 17], [17, 18], [18, 19], [19, 20],
      // Palm
      [0, 17], [5, 9], [9, 13], [13, 17]
    ];

    // Draw connections
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    connections.forEach(([i, j]) => {
      if (landmarks[i] && landmarks[j]) {
        ctx.beginPath();
        ctx.moveTo(landmarks[i].x * width, landmarks[i].y * height);
        ctx.lineTo(landmarks[j].x * width, landmarks[j].y * height);
        ctx.stroke();
      }
    });

    // Draw landmarks
    ctx.fillStyle = 'rgba(255, 255, 0, 0.9)';
    landmarks.forEach((landmark, index) => {
      ctx.beginPath();
      ctx.arc(landmark.x * width, landmark.y * height, index === 0 || index === 4 || index === 8 || index === 12 || index === 16 || index === 20 ? 6 : 4, 0, 2 * Math.PI);
      ctx.fill();
    });
  };

  // Camera initialization
  const initializeCamera = async () => {
    try {
      console.log('Requesting camera access...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
          frameRate: { ideal: 30 }
        }
      });
      
      if (videoRef.current && canvasRef.current) {
        console.log('Setting up video stream...');
        videoRef.current.srcObject = stream;
        videoRef.current.playsInline = true;
        canvasRef.current.width = 640;
        canvasRef.current.height = 480;

        await new Promise<void>((resolve, reject) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              console.log('Video metadata loaded');
              videoRef.current?.play()
                .then(() => {
                  console.log('Video playback started');
                  resolve();
                })
                .catch(error => {
                  console.error('Video playback failed:', error);
                  reject(error);
                });
            };
            videoRef.current.onerror = (error) => {
              console.error('Video error:', error);
              reject(error);
            };
          }
        });
        
        setState(prev => ({ ...prev, error: '' }));
        console.log('Camera initialization complete');
        return true;
      }
      return false;
    } catch (err) {
      setState(prev => ({
        ...prev,
        error: 'Camera access denied. Please allow camera permissions and refresh.'
      }));
      return false;
    }
  };

  // Helper functions for gesture recognition with improved accuracy
  const getDistance = (point1: HandLandmark, point2: HandLandmark): number => {
    return Math.sqrt(
      Math.pow(point1.x - point2.x, 2) +
      Math.pow(point1.y - point2.y, 2)
    );
  };

  const getAngle = (point1: HandLandmark, point2: HandLandmark): number => {
    const deltaX = point2.x - point1.x;
    const deltaY = point2.y - point1.y;
    return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
  };

  // Enhanced gesture recognition
  const recognizeGestureFromLandmarks = (landmarks: HandLandmark[]): { name: string; confidence: number } => {
    if (!landmarks || landmarks.length < 21) {
      return { name: 'none', confidence: 0 };
    }

    console.log('Analyzing hand landmarks...');

    // Hand landmark indices
    const THUMB_TIP = 4;
    const THUMB_IP = 3;
    const INDEX_FINGER_TIP = 8;
    const INDEX_FINGER_PIP = 6;
    const INDEX_FINGER_MCP = 5;
    const MIDDLE_FINGER_TIP = 12;
    const MIDDLE_FINGER_PIP = 10;
    const RING_FINGER_TIP = 16;
    const RING_FINGER_PIP = 14;
    const PINKY_TIP = 20;
    const PINKY_PIP = 18;

    // Enhanced finger state detection with tolerance
    const thumbExtended = Math.abs(landmarks[THUMB_TIP].x - landmarks[THUMB_IP].x) > 0.05;
    const indexExtended = landmarks[INDEX_FINGER_TIP].y < landmarks[INDEX_FINGER_PIP].y - 0.05;
    const middleExtended = landmarks[MIDDLE_FINGER_TIP].y < landmarks[MIDDLE_FINGER_PIP].y - 0.05;
    const ringExtended = landmarks[RING_FINGER_TIP].y < landmarks[RING_FINGER_PIP].y - 0.05;
    const pinkyExtended = landmarks[PINKY_TIP].y < landmarks[PINKY_PIP].y - 0.05;

    // Detect pointing gestures
    if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      const angle = getAngle(landmarks[INDEX_FINGER_MCP], landmarks[INDEX_FINGER_TIP]);
      const confidence = 85;
      
      if (angle > -30 && angle < 30) 
        return { name: 'pointing_right', confidence };
      if (angle > 150 || angle < -150) 
        return { name: 'pointing_left', confidence };
      if (angle > 60 && angle < 120) 
        return { name: 'pointing_down', confidence };
      if (angle > -120 && angle < -60) 
        return { name: 'pointing_up', confidence };
        
      return { name: 'pointing', confidence: 75 };
    }

    // Detect open palm
    if (thumbExtended && indexExtended && middleExtended && ringExtended && pinkyExtended) {
      return { name: 'open_palm', confidence: 90 };
    }

    // Detect peace sign
    if (indexExtended && middleExtended && !ringExtended && !pinkyExtended && !thumbExtended) {
      const separation = getDistance(landmarks[INDEX_FINGER_TIP], landmarks[MIDDLE_FINGER_TIP]);
      const confidence = separation > 0.05 ? 85 : 70;
      return { name: 'peace_sign', confidence };
    }

    // Detect OK sign
    const thumbIndexDistance = getDistance(landmarks[THUMB_TIP], landmarks[INDEX_FINGER_TIP]);
    if (thumbIndexDistance < 0.05 && middleExtended && ringExtended && pinkyExtended) {
      return { name: 'ok_sign', confidence: 85 };
    }

    // Detect pinch
    if (thumbIndexDistance < 0.04 && !middleExtended && !ringExtended && !pinkyExtended) {
      return { name: 'pinch', confidence: 80 };
    }

    // Detect fist
    if (!thumbExtended && !indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      return { name: 'fist', confidence: 85 };
    }

    return { name: 'none', confidence: 0 };
  };

  // Start gesture recognition
  const startGestureRecognition = async () => {
    try {
      // Check if already active
      if (state.isActive) {
        console.log('Gesture recognition is already active');
        return;
      }

      // Reset any previous error state
      setState(prev => ({ ...prev, error: '', isMediaPipeLoading: true }));

      // Clean up any existing instances
      stopGestureRecognition();

      // Initialize camera first
      console.log('Initializing camera...');
      const cameraInitialized = await initializeCamera();
      if (!cameraInitialized) {
        throw new Error('Failed to initialize camera');
      }

      // Load MediaPipe if not initialized
      if (!state.isInitialized) {
        console.log('Loading MediaPipe...');
        await loadMediaPipe();
      }

      // Check if another tab claimed control while we were initializing
      const controlCheckPromise = new Promise<boolean>((resolve) => {
        const checkTimeout = setTimeout(() => resolve(true), 1000);
        const handler = (event: MessageEvent) => {
          if (event.data.type === 'CONTROL_STATUS' && event.data.isControlling) {
            clearTimeout(checkTimeout);
            resolve(false);
          }
        };
        gestureChannel.addEventListener('message', handler);
        gestureChannel.postMessage({ type: 'REQUEST_CONTROL_STATUS' });
        
        // Clean up
        setTimeout(() => {
          gestureChannel.removeEventListener('message', handler);
          clearTimeout(checkTimeout);
        }, 1000);
      });

      const canTakeControl = await controlCheckPromise;
      
      if (!canTakeControl) {
        console.log('Another tab is already controlling gestures');
        setState(prev => ({ 
          ...prev, 
          isActive: false, 
          isMediaPipeLoading: false,
          error: 'Another tab is already controlling gestures'
        }));
        return;
      }

      // Start gesture recognition and take control
      setState(prev => ({ 
        ...prev, 
        isActive: true, 
        isMediaPipeLoading: false,
        isControllingTab: true  // This tab takes control
      }));
      
      // Notify other tabs that this tab is controlling
      gestureChannel.postMessage({ 
        type: 'CONTROL_STATUS', 
        isControlling: true 
      });
      
      console.log('Gesture recognition started successfully');
      console.log('This tab is now controlling gestures');
      
      // MediaPipe camera is now handling frame processing
    } catch (error) {
      console.error('Failed to start gesture recognition:', error);
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to start gesture recognition',
        isActive: false,
        isMediaPipeLoading: false
      }));
    }
  };

  // Stop gesture recognition
  const stopGestureRecognition = () => {
    console.log('Stopping gesture recognition...');
    
    // Update state first to prevent any new frame processing
    setState(prev => ({ 
      ...prev, 
      isActive: false,
      isControllingTab: false,
      isMediaPipeLoading: false,
      error: ''
    }));
    
    // Notify other tabs that control is available
    gestureChannel.postMessage({ type: 'CONTROL_RELEASED' });
    
    try {
      // Stop MediaPipe camera
      if (cameraRef.current) {
        try {
          // The camera might not have a stop method, so wrap in try-catch
          (cameraRef.current as any).stop?.();
        } catch (error) {
          console.error('Error stopping MediaPipe camera:', error);
        }
        cameraRef.current = null;
      }
      
      // Stop camera stream
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => {
          try {
            track.stop();
            console.log('Stopped camera track:', track.label);
          } catch (error) {
            console.error('Error stopping camera track:', error);
          }
        });
        videoRef.current.srcObject = null;
      }
      
      // Clear gesture recognizer
      if (gestureRecognizerRef.current) {
        // Remove any event listeners
        gestureRecognizerRef.current.onResults(() => {});
        gestureRecognizerRef.current = null;
      }
      
      console.log('Gesture recognition stopped successfully');
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  };

  // Execute actions based on recognized gestures
  const executeGestureAction = (gestureName: string) => {
    console.log(`Executing action for gesture: ${gestureName}`);
    
    // Broadcast the gesture to all tabs
    if (state.isControllingTab) {
      gestureChannel.postMessage({
        type: 'GESTURE_DETECTED',
        gesture: gestureName,
        timestamp: Date.now()
      });
    }
    
    const actions: Record<string, () => void> = {
      pointing_up: () => {
        window.scrollBy(0, -100);
        updateStats();
        console.log('Scrolled up');
      },
      pointing_down: () => {
        window.scrollBy(0, 100);
        updateStats();
        console.log('Scrolled down');
      },
      pointing_left: () => {
        window.history.back();
        updateStats();
        console.log('Navigated back');
      },
      pointing_right: () => {
        window.history.forward();
        updateStats();
        console.log('Navigated forward');
      },
      peace_sign: () => {
        window.location.reload();
        updateStats();
        console.log('Page refreshed');
      },
      open_palm: () => {
        window.scrollTo(0, 0);
        updateStats();
        console.log('Scrolled to top');
      },
      ok_sign: () => {
        if (onNavigateToLanding) {
          onNavigateToLanding();
        }
        updateStats();
        console.log('Navigated to landing');
      },
      fist: () => {
        window.scrollTo(0, document.body.scrollHeight);
        updateStats();
        console.log('Scrolled to bottom');
      }
    };

    if (actions[gestureName]) {
      actions[gestureName]();
    }
  };

  // Update performance statistics
  const updateStats = () => {
    setState(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        actionsExecuted: prev.stats.actionsExecuted + 1,
        accuracy: Math.min(100, (prev.stats.actionsExecuted / Math.max(1, prev.stats.gesturesDetected)) * 100)
      }
    }));
  };

  // Helper function for gesture name formatting
  const formatGestureName = (gesture: string): string => {
    return gesture
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Handle messages from other tabs
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'GESTURE_DETECTED' && !state.isControllingTab) {
        const { gesture } = event.data;
        console.log('Received gesture from controlling tab:', gesture);
        
        // Execute the gesture action in this tab
        const actions = {
          pointing_up: () => window.scrollBy(0, -100),
          pointing_down: () => window.scrollBy(0, 100),
          pointing_left: () => window.history.back(),
          pointing_right: () => window.history.forward(),
          peace_sign: () => window.location.reload(),
          open_palm: () => window.scrollTo(0, 0),
          ok_sign: () => onNavigateToLanding?.(),
          fist: () => window.scrollTo(0, document.body.scrollHeight)
        };

        if (actions[gesture as keyof typeof actions]) {
          actions[gesture as keyof typeof actions]();
        }
      }
    };

    gestureChannel.addEventListener('message', handleMessage);
    
    // Request control status when the component mounts
    gestureChannel.postMessage({ type: 'REQUEST_CONTROL_STATUS' });

    return () => {
      gestureChannel.removeEventListener('message', handleMessage);
      // If this tab was controlling, notify others it's no longer controlling
      if (state.isControllingTab) {
        gestureChannel.postMessage({ type: 'CONTROL_RELEASED' });
      }
      stopGestureRecognition();
    };
  }, [state.isControllingTab, onNavigateToLanding]);

  // Handle tab control management
  useEffect(() => {
    const handleTabControl = (event: MessageEvent) => {
      if (event.data.type === 'REQUEST_CONTROL_STATUS' && state.isControllingTab) {
        gestureChannel.postMessage({ 
          type: 'CONTROL_STATUS', 
          isControlling: true 
        });
      } else if (event.data.type === 'CONTROL_STATUS' && event.data.isControlling) {
        setState(prev => ({ ...prev, isControllingTab: false }));
      } else if (event.data.type === 'CONTROL_RELEASED') {
        // When control is released, this tab can take control
        setState(prev => ({ ...prev, isControllingTab: true }));
      }
    };

    gestureChannel.addEventListener('message', handleTabControl);

    return () => {
      gestureChannel.removeEventListener('message', handleTabControl);
    };
  }, [state.isControllingTab]);

  // Render component UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-3 rounded-xl">
              <Hand className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                AI Gesture Control
              </h1>
              <p className="text-gray-300">Real-time hand gesture recognition system</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {onNavigateToLanding && (
              <button
                onClick={onNavigateToLanding}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors backdrop-blur-sm"
              >
                <Home className="w-5 h-5" />
                Home
              </button>
            )}
            
            <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors backdrop-blur-sm">
              <Settings className="w-5 h-5" />
              Settings
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Camera Feed */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Live Camera Feed</h2>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${state.isActive ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                  <span className="text-sm text-gray-300">
                    {state.isActive ? 'Detecting' : 'Inactive'}
                  </span>
                  {state.isMediaPipeLoading && (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-400 border-t-transparent"></div>
                  )}
                </div>
              </div>
              
              <div className="relative aspect-video bg-black/50 rounded-xl overflow-hidden border border-white/10">
                {state.error ? (
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
                    <p className="text-red-300 text-center max-w-md">{state.error}</p>
                    <button 
                      onClick={startGestureRecognition}
                      className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      playsInline
                    />
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    />
                    
                    {/* Real-time Gesture Overlay */}
                    {state.isActive && (
                      <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg p-4 min-w-48">
                        <div className="flex items-center gap-2 mb-3">
                          <Activity className="w-5 h-5 text-green-400" />
                          <span className="font-semibold text-green-400">Live Detection</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-300">Gesture:</span>
                            <span className="font-medium text-white">
                              {formatGestureName(state.currentGesture)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-300">Confidence:</span>
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-gray-600 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-300 ${
                                    state.confidence > 75 ? 'bg-green-400' : 
                                    state.confidence > 50 ? 'bg-yellow-400' : 'bg-red-400'
                                  }`}
                                  style={{ width: `${Math.min(100, state.confidence)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-white w-12">
                                {state.confidence.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Gesture Instructions */}
                    {state.isActive && (
                      <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-lg p-4">
                        <h4 className="font-semibold text-white mb-2">Available Gestures:</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-300">
                          <div>👆 Point Up: Scroll Up</div>
                          <div>👇 Point Down: Scroll Down</div>
                          <div>👈 Point Left: Go Back</div>
                          <div>👉 Point Right: Go Forward</div>
                          <div>✌️ Peace Sign: Refresh</div>
                          <div>✋ Open Palm: Scroll to Top</div>
                          <div>👌 OK Sign: Go Home</div>
                          <div>✊ Fist: Scroll to Bottom</div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              
              <div className="flex justify-center mt-6">
                {!state.isActive ? (
                  <button
                    onClick={startGestureRecognition}
                    disabled={state.isMediaPipeLoading}
                    className="flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 disabled:opacity-50 rounded-full font-semibold transition-all duration-300 hover:scale-105 disabled:hover:scale-100"
                  >
                    <Camera className="w-5 h-5" />
                    {state.isMediaPipeLoading ? 'Loading AI...' : 'Start AI Detection'}
                  </button>
                ) : (
                  <button
                    onClick={stopGestureRecognition}
                    className="flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-400 hover:to-rose-400 rounded-full font-semibold transition-all duration-300 hover:scale-105"
                  >
                    <Power className="w-5 h-5" />
                    Stop Detection
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="space-y-6">
            {/* Current Status */}
            <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20">
              <h3 className="text-xl font-bold mb-4">Detection Status</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Current Gesture</span>
                  <span className="font-semibold text-white px-3 py-1 bg-white/20 rounded-full text-sm">
                    {formatGestureName(state.currentGesture)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Confidence Level</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          state.confidence > 75 ? 'bg-green-400' : 
                          state.confidence > 50 ? 'bg-yellow-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${Math.min(100, state.confidence)}%` }}
                      ></div>
                    </div>
                    <span className="font-semibold text-white w-12">{state.confidence.toFixed(0)}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">System Status</span>
                  <div className="flex items-center gap-2">
                    {state.isActive ? (
                      <>
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-green-400 font-medium">Active</span>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        <span className="text-gray-400">Standby</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Statistics */}
            <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm border border-white/20">
              <h3 className="text-xl font-bold mb-4">Performance Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Gestures Detected</span>
                  <span className="font-bold text-2xl text-blue-400">{state.stats.gesturesDetected}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Actions Executed</span>
                  <span className="font-bold text-2xl text-purple-400">{state.stats.actionsExecuted}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Detection Accuracy</span>
                  <span className="font-bold text-2xl text-green-400">{state.stats.accuracy.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestureNavigation;