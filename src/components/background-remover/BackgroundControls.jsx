import React from 'react';
import { EdgeControls } from './EdgeControls';
import { BackgroundPreview } from './BackgroundPreview';
import { ManualRefineBrush } from './ManualRefineBrush';

export function BackgroundControls({ options, onChange, onApply, activeResult, onUpdateResult }) {
  return (
    <div className="space-y-6">
      <EdgeControls
        options={options}
        onChange={onChange}
        onApply={onApply}
      />

      {activeResult && (
        <ManualRefineBrush
          activeResult={activeResult}
          onUpdateResult={onUpdateResult}
        />
      )}

      <BackgroundPreview
        options={options}
        onChange={onChange}
      />
    </div>
  );
}
