import React from 'react';
import { Icon, IconNames, Button, Badge, Panel, Input, Tooltip } from '../components/ui';

/**
 * Component Showcase - Design System Demo
 * 
 * Demonstrates all base UI primitive components with various states and variants.
 * Use this page to verify design system implementation and visual consistency.
 */

const ComponentShowcase = () => {
    return (
        <div className="min-h-screen bg-bg-primary p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="mb-12">
                    <h1 className="text-h1 font-bold text-text-primary mb-2">
                        Design System Showcase
                    </h1>
                    <p className="text-body text-text-secondary">
                        Enterprise UI Primitives - Dark-first, Professional, Control Room Aesthetic
                    </p>
                </div>

                {/* Icons */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Icons (Lucide React)</h2>
                    <div className="grid grid-cols-6 gap-4">
                        {Object.entries(IconNames).slice(0, 18).map(([key, iconName]) => (
                            <Tooltip key={key} content={key} position="top">
                                <div className="flex flex-col items-center gap-2 p-3 bg-bg-tertiary rounded-md hover:bg-bg-elevated cursor-pointer">
                                    <Icon name={iconName} size="lg" className="text-text-primary" />
                                    <span className="text-caption text-text-tertiary">{key}</span>
                                </div>
                            </Tooltip>
                        ))}
                    </div>
                </Panel>

                {/* Buttons */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Buttons</h2>
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Variants</h3>
                            <div className="flex flex-wrap gap-3">
                                <Button variant="primary">Primary Button</Button>
                                <Button variant="secondary">Secondary Button</Button>
                                <Button variant="ghost">Ghost Button</Button>
                                <Button variant="danger">Danger Button</Button>
                                <Button variant="primary" disabled>Disabled</Button>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Sizes</h3>
                            <div className="flex flex-wrap items-center gap-3">
                                <Button size="sm">Small</Button>
                                <Button size="md">Medium</Button>
                                <Button size="lg">Large</Button>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">With Icons</h3>
                            <div className="flex flex-wrap gap-3">
                                <Button variant="primary">
                                    <Icon name={IconNames.PLUS} size="sm" className="mr-2" />
                                    Add New
                                </Button>
                                <Button variant="secondary">
                                    <Icon name={IconNames.DOWNLOAD} size="sm" className="mr-2" />
                                    Download
                                </Button>
                                <Button variant="ghost">
                                    <Icon name={IconNames.REFRESH} size="sm" className="mr-2" />
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* Badges */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Badges</h2>
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Severity</h3>
                            <div className="flex flex-wrap gap-2">
                                <Badge type="severity" value="critical" />
                                <Badge type="severity" value="high" />
                                <Badge type="severity" value="medium" />
                                <Badge type="severity" value="info" />
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Status</h3>
                            <div className="flex flex-wrap gap-2">
                                <Badge type="status" value="active" />
                                <Badge type="status" value="inactive" />
                                <Badge type="status" value="pending" />
                                <Badge type="status" value="success" />
                                <Badge type="status" value="warning" />
                                <Badge type="status" value="error" />
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Roles</h3>
                            <div className="flex flex-wrap gap-2">
                                <Badge type="role" value="admin" />
                                <Badge type="role" value="manager" />
                                <Badge type="role" value="warehouse" />
                                <Badge type="role" value="delivery" />
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Sizes</h3>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge type="status" value="active" size="sm" />
                                <Badge type="status" value="active" size="md" />
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* Panels */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Panels</h2>
                    <div className="grid grid-cols-3 gap-4">
                        <Panel variant="default" padding="md">
                            <h3 className="text-h3 font-medium text-text-primary mb-2">Default Panel</h3>
                            <p className="text-body text-text-secondary">Background: bg-secondary</p>
                        </Panel>
                        <Panel variant="elevated" padding="md">
                            <h3 className="text-h3 font-medium text-text-primary mb-2">Elevated Panel</h3>
                            <p className="text-body text-text-secondary">Background: bg-tertiary</p>
                        </Panel>
                        <Panel variant="bordered" padding="md">
                            <h3 className="text-h3 font-medium text-text-primary mb-2">Bordered Panel</h3>
                            <p className="text-body text-text-secondary">With border</p>
                        </Panel>
                    </div>
                </Panel>

                {/* Inputs */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Inputs</h2>
                    <div className="space-y-4 max-w-md">
                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="Enter your email"
                            fullWidth
                        />
                        <Input
                            label="Password"
                            type="password"
                            placeholder="Enter password"
                            fullWidth
                        />
                        <Input
                            label="Search"
                            type="text"
                            placeholder="Search..."
                            fullWidth
                        />
                        <Input
                            label="With Error"
                            type="text"
                            placeholder="Invalid input"
                            error="This field is required"
                            fullWidth
                        />
                        <Input
                            label="Disabled"
                            type="text"
                            placeholder="Disabled input"
                            disabled
                            fullWidth
                        />
                    </div>
                </Panel>

                {/* Typography */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Typography</h2>
                    <div className="space-y-3">
                        <div>
                            <span className="text-caption text-text-tertiary">Display</span>
                            <h1 className="text-display font-bold text-text-primary">Display Heading (32px)</h1>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">H1</span>
                            <h1 className="text-h1 font-bold text-text-primary">Heading 1 (24px)</h1>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">H2</span>
                            <h2 className="text-h2 font-semibold text-text-primary">Heading 2 (20px)</h2>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">H3</span>
                            <h3 className="text-h3 font-medium text-text-primary">Heading 3 (18px)</h3>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">Body</span>
                            <p className="text-body text-text-primary">Body text (14px) - The quick brown fox jumps over the lazy dog.</p>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">Label</span>
                            <p className="text-label text-text-secondary">Label text (12px)</p>
                        </div>
                        <div>
                            <span className="text-caption text-text-tertiary">Caption</span>
                            <p className="text-caption text-text-tertiary">Caption text (11px)</p>
                        </div>
                    </div>
                </Panel>

                {/* Colors */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Color Palette</h2>
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Backgrounds</h3>
                            <div className="grid grid-cols-4 gap-2">
                                <div className="bg-bg-primary p-4 rounded border border-border-default">
                                    <span className="text-caption text-text-primary">Primary</span>
                                </div>
                                <div className="bg-bg-secondary p-4 rounded border border-border-default">
                                    <span className="text-caption text-text-primary">Secondary</span>
                                </div>
                                <div className="bg-bg-tertiary p-4 rounded border border-border-default">
                                    <span className="text-caption text-text-primary">Tertiary</span>
                                </div>
                                <div className="bg-bg-elevated p-4 rounded border border-border-default">
                                    <span className="text-caption text-text-primary">Elevated</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-label font-medium text-text-secondary mb-2">Severity</h3>
                            <div className="grid grid-cols-4 gap-2">
                                <div className="bg-severity-critical/10 border border-severity-critical/20 p-4 rounded">
                                    <span className="text-caption text-severity-critical">Critical</span>
                                </div>
                                <div className="bg-severity-high/10 border border-severity-high/20 p-4 rounded">
                                    <span className="text-caption text-severity-high">High</span>
                                </div>
                                <div className="bg-severity-medium/10 border border-severity-medium/20 p-4 rounded">
                                    <span className="text-caption text-severity-medium">Medium</span>
                                </div>
                                <div className="bg-severity-info/10 border border-severity-info/20 p-4 rounded">
                                    <span className="text-caption text-severity-info">Info</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* Tooltips */}
                <Panel variant="bordered" padding="lg">
                    <h2 className="text-h2 font-semibold text-text-primary mb-4">Tooltips</h2>
                    <div className="flex gap-4">
                        <Tooltip content="Tooltip on top" position="top">
                            <Button variant="secondary">Hover (Top)</Button>
                        </Tooltip>
                        <Tooltip content="Tooltip on right" position="right">
                            <Button variant="secondary">Hover (Right)</Button>
                        </Tooltip>
                        <Tooltip content="Tooltip on bottom" position="bottom">
                            <Button variant="secondary">Hover (Bottom)</Button>
                        </Tooltip>
                        <Tooltip content="Tooltip on left" position="left">
                            <Button variant="secondary">Hover (Left)</Button>
                        </Tooltip>
                    </div>
                </Panel>
            </div>
        </div>
    );
};

export default ComponentShowcase;
