"use client"


import type React from "react"
import { useEffect, useState } from "react"
import { Hand, Zap, Globe, ArrowRight, Eye, Sparkles, MousePointer, Layers, Cpu } from "lucide-react"

interface LandingPageProps {
  onNavigateToGesture: () => void
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToGesture }) => {
  const [scrollY, setScrollY] = useState(0)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("scroll", handleScroll)
    window.addEventListener("mousemove", handleMouseMove)

    setIsVisible(true)

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [])

  const generateFloatingElements = (count: number) => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      opacity: Math.random() * 0.3 + 0.1,
      speed: Math.random() * 0.3 + 0.1,
      delay: Math.random() * 5,
    }))
  }

  const [floatingElements] = useState(() => generateFloatingElements(80))

  return (
    <div className="min-h-screen text-gray-900 overflow-hidden relative bg-gradient-to-br from-white via-gray-50 to-gray-100">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Floating geometric elements */}
        {floatingElements.map((element) => (
          <div
            key={element.id}
            className="absolute rounded-full bg-gradient-to-r from-gray-900 to-black animate-float-gentle"
            style={{
              left: `${element.x}%`,
              top: `${element.y}%`,
              width: `${element.size}px`,
              height: `${element.size}px`,
              opacity: element.opacity,
              transform: `translate(${scrollY * element.speed * 0.1}px, ${scrollY * element.speed * 0.05}px)`,
              animationDelay: `${element.delay}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          />
        ))}

        <div
          className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-r from-gray-900/5 to-black/10 rounded-full blur-3xl animate-pulse-slow"
          style={{
            transform: `translate(${scrollY * 0.1}px, ${scrollY * 0.05}px) translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`,
          }}
        />
        <div
          className="absolute top-40 right-20 w-80 h-80 bg-gradient-to-r from-black/5 to-gray-800/10 rounded-full blur-3xl animate-pulse-slow"
          style={{
            transform: `translate(${scrollY * -0.08}px, ${scrollY * 0.03}px) translate(${mousePosition.x * -0.015}px, ${mousePosition.y * 0.015}px)`,
            animationDelay: "2s",
          }}
        />
        <div
          className="absolute bottom-20 left-1/3 w-72 h-72 bg-gradient-to-r from-gray-700/5 to-gray-900/10 rounded-full blur-3xl animate-pulse-slow"
          style={{
            transform: `translate(${scrollY * 0.06}px, ${scrollY * -0.04}px) translate(${mousePosition.x * 0.01}px, ${mousePosition.y * -0.01}px)`,
            animationDelay: "4s",
          }}
        />

        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-30 animate-flow" />
        <div className="absolute top-2/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-black to-transparent opacity-20 animate-flow-delayed" />
      </div>

      {/* Hero Section */}
      <section className="relative px-6 py-20 lg:px-8 min-h-screen flex items-center">
        <div
          className="absolute inset-0 bg-gradient-to-r from-white/80 to-gray-50/60 backdrop-blur-sm"
          style={{
            transform: `translateY(${scrollY * 0.3}px)`,
          }}
        />

        <div className="relative max-w-6xl mx-auto w-full">
          <div className="text-center">
            <div
              className={`flex justify-center mb-8 transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{
                transform: `translateY(${scrollY * -0.2}px) rotateX(${scrollY * 0.1}deg)`,
              }}
            >
              <div className="relative group cursor-pointer">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-all duration-700 animate-pulse-gentle"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 rounded-full blur-2xl opacity-10 animate-ping-slow"></div>
                <div className="relative bg-gradient-to-r from-gray-900 to-black p-8 rounded-full transform group-hover:scale-110 transition-all duration-700 group-hover:rotate-12 shadow-2xl border border-gray-200">
                  <Hand className="w-20 h-20 text-white animate-pulse-gentle" />
                </div>

                <div className="absolute inset-0 animate-spin-slow">
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="w-3 h-3 bg-gradient-to-r from-gray-900 to-black rounded-full animate-bounce-gentle"></div>
                  </div>
                </div>
                <div className="absolute inset-0 animate-spin-reverse">
                  <div className="absolute top-1/2 -right-3 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-gradient-to-r from-black to-gray-800 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="absolute inset-0 animate-spin-slow-reverse">
                  <div className="absolute bottom-0 left-0 transform">
                    <MousePointer className="w-4 h-4 text-gray-900 animate-bounce-gentle" />
                  </div>
                </div>
              </div>
            </div>

            <h1
              className={`bitcount text-5xl md:text-8xl font-bold mb-8 bg-gradient-to-r from-gray-900 via-black to-gray-700 bg-clip-text text-transparent transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{
                transform: `translateY(${scrollY * -0.1}px)`,
                transitionDelay: "200ms",

              }}
            >
              <span className="inline-block hover:animate-bounce-gentle hover:bg-gradient-to-r hover:from-black hover:to-gray-900 hover:bg-clip-text transition-all duration-500">
               <span >
  Gesture
</span>
              </span>{" "}
              <span className="inline-block hover:animate-bounce-gentle hover:bg-gradient-to-r hover:from-gray-900 hover:to-black hover:bg-clip-text transition-all duration-500 delay-100">
                Navigation
              </span>
            </h1>

            <p
              className={`text-xl md:text-2xl mb-10 font-mono text-gray-600 max-w-4xl mx-auto leading-relaxed transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{
                transform: `translateY(${scrollY * -0.05}px)`,
                transitionDelay: "400ms",
              }}
            >
              Experience the future of web browsing with AI-powered hand gesture recognition. Control your browser tabs,
              scroll, and navigate with simple hand movements through an elegant digital interface.
            </p>

            <div
              className={`flex flex-col sm:flex-row gap-6 justify-center transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{
                transform: `translateY(${scrollY * 0.05}px)`,
                transitionDelay: "600ms",
              }}
            >
              <button
                onClick={onNavigateToGesture}
                className="group relative px-10 py-5 bg-gradient-to-r from-gray-900 to-black border-2 border-gray-300 rounded-full font-semibold text-lg text-white transition-all duration-500 hover:shadow-2xl hover:shadow-gray-900/50 hover:scale-105 transform hover:-translate-y-2 hover:border-gray-900 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-shimmer"></div>
                <span className="relative flex items-center gap-3 z-10">
                  <Cpu className="w-5 h-5 transition-transform group-hover:rotate-180 duration-500" />
                  Start Gesture Control
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2 group-hover:scale-110" />
                </span>
              </button>

              <button className="group px-10 py-5 border-2 border-gray-900 rounded-full font-semibold text-lg text-gray-900 transition-all duration-500 hover:bg-gray-900 hover:text-white hover:shadow-lg hover:shadow-gray-900/30 transform hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
                <span className="relative z-10 flex items-center gap-2">
                  <Eye className="w-5 h-5 transition-transform group-hover:scale-110" />
                  Watch Demo
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 lg:px-8 relative">
        <div
          className="max-w-6xl mx-auto"
          style={{
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
        >
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-gray-900 to-black bg-clip-text text-transparent">
              Revolutionary Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Powered by advanced computer vision and machine learning for seamless interaction across your digital
              workspace
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div
              className="group relative p-10 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-gray-200 hover:border-gray-900 transition-all duration-700 hover:scale-105 transform hover:-translate-y-4 cursor-pointer overflow-hidden"
              style={{
                transform: `translateY(${scrollY * 0.05}px) scale(1) translateY(0px)`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-900/5 to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-gray-900 to-black rounded-3xl opacity-0 group-hover:opacity-10 blur transition-opacity duration-700"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-900 to-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
              <div className="relative">
                <div className="bg-gradient-to-r from-gray-900 to-black p-4 rounded-2xl w-fit mb-6 transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-700 shadow-lg">
                  <Eye className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 group-hover:text-gray-900 transition-colors duration-500">
                  Real-time Recognition
                </h3>
                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-500">
                  Advanced AI detects and interprets hand gestures in real-time with 99% accuracy, ensuring smooth and
                  responsive navigation through your digital workspace.
                </p>
              </div>
            </div>

            <div
              className="group relative p-10 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-gray-200 hover:border-gray-900 transition-all duration-700 hover:scale-105 transform hover:-translate-y-4 cursor-pointer overflow-hidden"
              style={{
                transform: `translateY(${scrollY * 0.03}px) scale(1) translateY(0px)`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-900/5 to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-gray-900 to-black rounded-3xl opacity-0 group-hover:opacity-10 blur transition-opacity duration-700"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-900 to-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700 delay-100"></div>
              <div className="relative">
                <div className="bg-gradient-to-r from-gray-900 to-black p-4 rounded-2xl w-fit mb-6 transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-700 shadow-lg">
                  <Globe className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 group-hover:text-gray-900 transition-colors duration-500">
                  Universal Browser Control
                </h3>
                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-500">
                  Control any browser tab, switch between applications, and navigate across your entire browsing
                  experience seamlessly through elegant gestures.
                </p>
              </div>
            </div>

            <div
              className="group relative p-10 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-gray-200 hover:border-gray-900 transition-all duration-700 hover:scale-105 transform hover:-translate-y-4 cursor-pointer overflow-hidden"
              style={{
                transform: `translateY(${scrollY * 0.07}px) scale(1) translateY(0px)`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-900/5 to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute -inset-1 bg-gradient-to-r from-gray-900 to-black rounded-3xl opacity-0 group-hover:opacity-10 blur transition-opacity duration-700"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-900 to-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700 delay-200"></div>
              <div className="relative">
                <div className="bg-gradient-to-r from-gray-900 to-black p-4 rounded-2xl w-fit mb-6 transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-700 shadow-lg">
                  <Zap className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 group-hover:text-gray-900 transition-colors duration-500">
                  Lightning Fast
                </h3>
                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-500">
                  Ultra-low latency processing ensures your gestures are recognized and executed instantly, providing a
                  fluid experience at light speed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gesture Guide Section */}
      <section className="py-24 px-6 lg:px-8 relative bg-gradient-to-r from-gray-50 to-white">
        <div
          className="max-w-6xl mx-auto"
          style={{
            transform: `translateY(${scrollY * 0.08}px)`,
          }}
        >
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-gray-900 to-black bg-clip-text text-transparent">
              Simple Gestures, Powerful Control
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Learn the intuitive hand gestures that will transform how you navigate through your digital workspace
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                gesture: "👆",
                action: "Scroll Up",
                description: "Point index finger up",
                color: "from-gray-900 to-black",
              },
              {
                gesture: "👇",
                action: "Scroll Down",
                description: "Point index finger down",
                color: "from-black to-gray-800",
              },
              {
                gesture: "👈",
                action: "Previous Tab",
                description: "Point index finger left",
                color: "from-gray-800 to-gray-900",
              },
              {
                gesture: "👉",
                action: "Next Tab",
                description: "Point index finger right",
                color: "from-gray-900 to-gray-700",
              },
              { gesture: "✋", action: "Stop/Pause", description: "Show open palm", color: "from-black to-gray-900" },
              { gesture: "👌", action: "Click/Select", description: "Make OK sign", color: "from-gray-700 to-black" },
              {
                gesture: "✌️",
                action: "Refresh Page",
                description: "Show peace sign",
                color: "from-gray-900 to-gray-800",
              },
              { gesture: "🤏", action: "Zoom", description: "Pinch gesture", color: "from-black to-gray-700" },
            ].map((item, index) => (
              <div
                key={index}
                className="group relative p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-gray-900 transition-all duration-500 hover:scale-110 transform hover:-translate-y-3 cursor-pointer overflow-hidden"
                style={{
                  animationDelay: `${300 + index * 100}ms`,
                  transform: `translateY(${scrollY * (0.02 + index * 0.005)}px) scale(1) translateY(0px)`,
                }}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                ></div>
                <div
                  className={`absolute -inset-1 bg-gradient-to-r ${item.color} rounded-2xl opacity-0 group-hover:opacity-10 blur transition-opacity duration-500`}
                ></div>
                <div
                  className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${item.color} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500`}
                ></div>
                <div className="relative text-center">
                  <div className="text-5xl mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 group-hover:animate-bounce-gentle">
                    {item.gesture}
                  </div>
                  <h3 className="text-lg font-bold mb-3 group-hover:text-gray-900 transition-colors duration-300">
                    {item.action}
                  </h3>
                  <p className="text-gray-500 text-sm group-hover:text-gray-700 transition-colors duration-300">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-8 relative">
        <div
          className="max-w-5xl mx-auto text-center"
          style={{
            transform: `translateY(${scrollY * 0.06}px)`,
          }}
        >
          <div className="relative p-16 bg-gradient-to-r from-white to-gray-50 rounded-3xl border-2 border-gray-200 transform hover:scale-105 transition-all duration-700 shadow-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900/5 to-black/10 animate-pulse-slow"></div>
            <div className="absolute -inset-1 bg-gradient-to-r from-gray-900 to-black rounded-3xl opacity-0 hover:opacity-10 blur transition-opacity duration-700"></div>
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-gray-900 via-black to-gray-900 animate-shimmer"></div>
            <div className="relative">
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="bg-gradient-to-r from-gray-900 to-black p-6 rounded-full">
                    <Sparkles className="w-16 h-16 text-white animate-pulse-gentle" />
                  </div>
                  <div className="absolute inset-0 animate-ping-slow">
                    <div className="bg-gradient-to-r from-gray-900 to-black p-6 rounded-full opacity-20">
                      <Sparkles className="w-16 h-16 text-white" />
                    </div>
                  </div>
                </div>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-8 bg-gradient-to-r from-gray-900 to-black bg-clip-text text-transparent">
                Ready to Transform Your Browsing?
              </h2>
              <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
                Join thousands of digital innovators who have revolutionized their browsing experience with elegant
                gesture control
              </p>
              <button
                onClick={onNavigateToGesture}
                className="group relative px-12 py-6 bg-gradient-to-r from-gray-900 to-black border-2 border-gray-300 rounded-full font-bold text-xl text-white transition-all duration-500 hover:shadow-2xl hover:shadow-gray-900/50 hover:scale-110 transform hover:-translate-y-3 hover:border-gray-900 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-shimmer"></div>
                <span className="relative flex items-center gap-4 z-10">
                  <Layers className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" />
                  Launch Gesture Control
                  <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-3 group-hover:scale-125" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.1; }
          50% { transform: translateY(-8px) rotate(2deg); opacity: 0.3; }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.05); }
        }
        
        @keyframes pulse-gentle {
          0%, 100% { opacity: 0.8; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.02); }
        }
        
        @keyframes bounce-gentle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes flow {
          0% { transform: translateX(-100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes flow-delayed {
          0% { transform: translateX(-100%); opacity: 0; }
          50% { opacity: 0.5; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-float-gentle {
          animation: float-gentle 4s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        
        .animate-pulse-gentle {
          animation: pulse-gentle 2s ease-in-out infinite;
        }
        
        .animate-bounce-gentle {
          animation: bounce-gentle 2s ease-in-out infinite;
        }
        
        .animate-ping-slow {
          animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        
        .animate-spin-reverse {
          animation: spin-reverse 15s linear infinite;
        }
        
        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 25s linear infinite;
        }
        
        .animate-flow {
          animation: flow 8s linear infinite;
          animation-delay: 2s;
        }
        
        .animate-flow-delayed {
          animation: flow-delayed 10s linear infinite;
          animation-delay: 5s;
        }
        
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
      `}</style>
    </div>
  )
}

export default LandingPage
