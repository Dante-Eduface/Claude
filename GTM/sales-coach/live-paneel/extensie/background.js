'use strict';

// Klik op het icoon opent het zijpaneel.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

// Alt+P: pauzeer of hervat. Het paneel handelt het af.
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-pause') {
    chrome.runtime.sendMessage({ type: 'toggle-pause' }).catch(() => {});
  }
});
