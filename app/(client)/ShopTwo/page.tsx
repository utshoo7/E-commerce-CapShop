import Link from "next/link";
import Breadcrumb from "@/components/shared/Breadcrumb";

export default function ShopTwo() {
  return (
    <>
      <main>
        <Breadcrumb
            title="Accessories"
            itemsCount={0}
            path={["Home", "Accessories"]}
        />
        
        {/* Futuristic Coming Soon Section */}
        <section className="min-h-screen flex items-center justify-center py-20 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="container mx-auto px-4">
            <div className="relative max-w-4xl mx-auto">
              {/* Animated background elements - Cohesive color scheme */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400/5 via-purple-400/5 to-indigo-400/5 rounded-3xl blur-3xl"></div>
              <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
              <div className="absolute -bottom-8 right-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-2000"></div>
              <div className="absolute -right-4 top-1/2 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-4000"></div>

              {/* Main content */}
              <div className="relative backdrop-blur-xl bg-white/90 rounded-3xl border border-indigo-200/30 shadow-2xl p-8 md:p-16 text-center">
                {/* Tech accent line */}
                <div className="flex items-center justify-center gap-4 mb-8">
                  <div className="h-1 w-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"></div>
                  <span className="text-2xl md:text-4xl lg:text-5xl uppercase tracking-widest font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-700">
                    Coming Soon
                  </span>
                  <div className="h-1 w-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full"></div>
                </div>

                {/* Main heading */}
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900">
                  Accessories
                </h1>

                {/* Subtitle */}
                <p className="text-xl md:text-2xl text-indigo-900 mb-4 font-semibold">
                  Premium collection launching soon
                </p>

                {/* Description */}
                <p className="text-indigo-800 text-lg max-w-2xl mx-auto mb-12">
                  We're crafting an exclusive selection of premium accessories to complement your style. 
                  Get ready for something extraordinary coming your way.
                </p>

                {/* Animated tech elements */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-12">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <span className="text-sm font-semibold text-indigo-900">Premium Quality</span>
                  </div>

                  <div className="hidden md:block w-px h-12 bg-gradient-to-b from-transparent via-indigo-300 to-transparent"></div>

                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center mb-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                      </svg>
                    </div>
                    <span className="text-sm font-semibold text-indigo-900">Curated Selection</span>
                  </div>

                  <div className="hidden md:block w-px h-12 bg-gradient-to-b from-transparent via-indigo-300 to-transparent"></div>

                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span className="text-sm font-semibold text-indigo-900">Best Value</span>
                  </div>
                </div>

                {/* Call to action */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button className="px-8 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 border border-indigo-700">
                    Notify Me
                  </button>
                  <Link href="/ShopOne">
                    <button className="px-8 py-3 rounded-full border-2 border-indigo-300 text-indigo-700 font-semibold hover:border-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all duration-300">
                      Continue Shopping
                    </button>
                  </Link>
                </div>

                {/* Loading animation */}
                <div className="mt-12 flex justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '0s' }}></div>
                  <div className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 0.2;
          }
          50% {
            opacity: 0.3;
          }
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        @keyframes bounce {
          0%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </>
  );
}
