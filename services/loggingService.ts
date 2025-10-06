import React from 'react';

/**
 * Sends error information to a centralized logging server.
 * In a real application, this would make a network request to a service like Sentry, LogRocket, or a custom backend.
 * @param error - The error object that was caught.
 * @param errorInfo - The React error info object with component stack.
 */
export const logErrorToServer = (error: Error, errorInfo: React.ErrorInfo) => {
  // This is a mock implementation.
  // A real implementation would look something like this:
  //
  // fetch('/api/log-error', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     message: error.toString(),
  //     stack: error.stack,
  //     componentStack: errorInfo.componentStack,
  //     timestamp: new Date().toISOString(),
  //   }),
  // });

  console.log("Logging to server:", {
    message: error.toString(),
    stack: error.stack,
    componentStack: errorInfo.componentStack,
  });
};
