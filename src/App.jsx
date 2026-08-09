import React, { useState } from 'react';
import { useTheme } from './hooks/useTheme';
import { useImageProcessor } from './hooks/useImageProcessor';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { Dropzone } from './components/common/Dropzone';
import { Modal } from './components/common/Modal';

import { Hero } from './components/landing/Hero';
import { ToolCards } from './components/landing/ToolCards';
import { HowItWorks } from './components/landing/HowItWorks';
import { FeaturesGrid } from './components/landing/FeaturesGrid';
import { FAQ } from './components/landing/FAQ';
import { PrivacyBanner } from './components/landing/PrivacyBanner';

import { BackgroundRemover } from './components/background-remover/BackgroundRemover';
import { ImageEnhancer } from './components/enhancer/ImageEnhancer';

import { RecentProjects } from './components/history/RecentProjects';
import { BatchProcessor } from './components/batch/BatchProcessor';

export default function App() {
  const [theme, setTheme] = useTheme();
  const {
    activeTool,
    setActiveTool,
    currentImage,
    processedResult,
    setProcessedResult,
    isProcessing,
    progressState,
    errorMessage,
    setErrorMessage,
    removerOptions,
    setRemoverOptions,
    enhancerOptions,
    setEnhancerOptions,
    recentProjects,
    clearHistory,
    handleFileUpload,
    runBackgroundRemover,
    runImageEnhancer,
    handleExport,
    resetEditor,
    batchQueue,
    setBatchQueue
  } = useImageProcessor();

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);

  // Trigger file upload and automatically process with selected tool
  const onFileSelectAndProcess = async (file, toolToOpen) => {
    try {
      const parsed = await handleFileUpload(file, toolToOpen);
      if (toolToOpen === 'remover') {
        runBackgroundRemover({});
      } else if (toolToOpen === 'enhancer') {
        runImageEnhancer({});
      }
    } catch (err) {
      // Handled in hook
    }
  };

  const onBatchFilesSelected = (files) => {
    setBatchQueue(files);
    setShowBatchModal(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-text transition-colors">
      
      {/* Top Header */}
      <Header
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onOpenHistory={() => setShowHistoryModal(true)}
        theme={theme}
        setTheme={setTheme}
        onReset={resetEditor}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {currentImage ? (
          // WORKSPACE EDITOR VIEW
          activeTool === 'remover' ? (
            <BackgroundRemover
              currentImage={currentImage}
              processedResult={processedResult}
              setProcessedResult={setProcessedResult}
              isProcessing={isProcessing}
              progressState={progressState}
              options={removerOptions}
              onOptionsChange={(opts) => setRemoverOptions((prev) => ({ ...prev, ...opts }))}
              onRunRemover={runBackgroundRemover}
              onExport={handleExport}
              onReset={resetEditor}
            />
          ) : (
            <ImageEnhancer
              currentImage={currentImage}
              processedResult={processedResult}
              isProcessing={isProcessing}
              progressState={progressState}
              options={enhancerOptions}
              onOptionsChange={(opts) => setEnhancerOptions((prev) => ({ ...prev, ...opts }))}
              onRunEnhancer={runImageEnhancer}
              onExport={handleExport}
              onReset={resetEditor}
            />
          )
        ) : (
          // SAAS LANDING PAGE & DROPZONE VIEW
          <div className="space-y-12">
            
            {/* Hero Section */}
            <Hero
              onStartEditing={() => {
                document.getElementById('upload-area')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onTryRemover={() => {
                setActiveTool('remover');
                document.getElementById('upload-area')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onTryEnhancer={() => {
                setActiveTool('enhancer');
                document.getElementById('upload-area')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Main Interactive Tool Cards */}
            <ToolCards
              onSelectTool={(tool) => {
                setActiveTool(tool);
                document.getElementById('upload-area')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Upload Area Anchor */}
            <div id="upload-area" className="max-w-4xl mx-auto space-y-4 pt-4">
              <div className="text-center space-y-1">
                <h3 className="text-2xl font-extrabold text-text">
                  Upload Image for {activeTool === 'enhancer' ? 'AI Enhancement & 4K Upscaling' : 'AI Background Removal'}
                </h3>
                <p className="text-sm text-text-muted">
                  Supports PNG, JPG, JPEG, WEBP, and SVG files up to 50MB
                </p>
              </div>

              <Dropzone
                onFileSelected={(file) => onFileSelectAndProcess(file, activeTool || 'remover')}
                onBatchFilesSelected={onBatchFilesSelected}
              />
            </div>

            {/* Privacy Guarantee Banner */}
            <PrivacyBanner />

            {/* How It Works Steps */}
            <HowItWorks />

            {/* Features Showcase */}
            <FeaturesGrid />

            {/* Frequently Asked Questions */}
            <FAQ />

          </div>
        )}

      </main>

      {/* Footer */}
      <Footer
        onOpenPrivacy={() => setShowPrivacyModal(true)}
        onOpenTerms={() => setShowTermsModal(true)}
      />

      {/* MODALS */}
      <RecentProjects
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        projects={recentProjects}
        onClearHistory={clearHistory}
      />

      {/* Batch Processor Modal */}
      {showBatchModal && (
        <Modal isOpen={showBatchModal} onClose={() => setShowBatchModal(false)} title="Batch Image Processing">
          <BatchProcessor
            files={batchQueue}
            activeTool={activeTool || 'remover'}
            onClose={() => setShowBatchModal(false)}
          />
        </Modal>
      )}

      {/* Privacy Policy Modal */}
      <Modal isOpen={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} title="Privacy Policy">
        <div className="space-y-3 text-xs text-text-muted leading-relaxed">
          <p className="font-bold text-text text-sm">Your Privacy is Paramount</p>
          <p>
            PixelForge AI processes image segmentation and super-resolution upscaling in your local web browser session. We do not permanently store or analyze your uploaded images on remote servers.
          </p>
          <p>
            No personal data, email, or device fingerprints are collected or shared with third parties.
          </p>
        </div>
      </Modal>

      {/* Terms of Service Modal */}
      <Modal isOpen={showTermsModal} onClose={() => setShowTermsModal(false)} title="Terms of Service">
        <div className="space-y-3 text-xs text-text-muted leading-relaxed">
          <p className="font-bold text-text text-sm">PixelForge AI Terms</p>
          <p>
            You retain 100% ownership of all original and processed images created using PixelForge AI. You may use exported 4K images for personal and commercial projects without attribution.
          </p>
        </div>
      </Modal>

      {/* Toast Notification */}
      <Toast
        message={errorMessage}
        type="error"
        onClose={() => setErrorMessage(null)}
      />

    </div>
  );
}
