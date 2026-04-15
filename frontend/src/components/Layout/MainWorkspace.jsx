import React from 'react';

/**
 * Main Workspace - Content container
 * 
 * Main content area that wraps page content.
 * Simplified for full-page view without breadcrumbs.
 */

const MainWorkspace = ({ children }) => {
    return (
        <div className="flex-1 overflow-y-auto bg-bg-primary">
            <div className="p-6 h-full">
                {children}
            </div>
        </div>
    );
};

export default MainWorkspace;
