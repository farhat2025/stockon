# Accessibility Testing Procedures

This comprehensive guide covers accessibility testing tools, procedures, and best practices for frontend applications.

## Table of Contents

1. [Automated Testing Tools](#automated-testing-tools)
2. [Manual Testing Procedures](#manual-testing-procedures)
3. [Screen Reader Testing](#screen-reader-testing)
4. [Color and Contrast Testing](#color-and-contrast-testing)
5. [Keyboard Navigation Testing](#keyboard-navigation-testing)
6. [Accessibility Linting](#accessibility-linting)
7. [CI/CD Integration](#cicd-integration)
8. [Accessibility Component Library](#accessibility-component-library)

## Automated Testing Tools

### 1. Jest Testing with jest-axe

```javascript
// src/tests/accessibility.test.tsx
import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { BrowserRouter } from 'react-router-dom';
import App from '../App';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Common test wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
);

describe('Accessibility Tests', () => {
  test('App component should not have any automatically detectable accessibility issues', async () => {
    const { container } = render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Homepage should be accessible', async () => {
    const { container } = render(
      <TestWrapper>
        <div>
          <header>
            <nav>
              <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/dashboard">Dashboard</a></li>
                <li><a href="/marketplace">Marketplace</a></li>
              </ul>
            </nav>
          </header>
          <main>
            <h1>Welcome to StockOn</h1>
            <p>Your AI-powered investment platform</p>
            <button>Get Started</button>
          </main>
        </div>
      </TestWrapper>
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Form components should be accessible', async () => {
    const { container } = render(
      <TestWrapper>
        <form>
          <fieldset>
            <legend>Personal Information</legend>
            <label htmlFor="name">Name</label>
            <input type="text" id="name" name="name" />
            
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" aria-describedby="email-help" />
            <div id="email-help">We'll never share your email</div>
            
            <button type="submit">Submit</button>
          </fieldset>
        </form>
      </TestWrapper>
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  test('Modal dialog should be accessible', async () => {
    const { container } = render(
      <TestWrapper>
        <div role="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description" aria-modal="true">
          <h2 id="dialog-title">Confirm Action</h2>
          <p id="dialog-description">Are you sure you want to proceed?</p>
          <button>Cancel</button>
          <button>Confirm</button>
        </div>
      </TestWrapper>
    );
    
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
```

### 2. Cypress Accessibility Testing

```javascript
// cypress/support/commands.ts
import 'cypress-axe';

Cypress.Commands.add('checkA11y', (context?: string, options?: any) => {
  cy.injectAxe();
  cy.checkA11y(context, options);
});

// cypress/e2e/accessibility.cy.ts
describe('Accessibility Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Homepage should be accessible', () => {
    cy.checkA11y();
  });

  it('Dashboard should be accessible', () => {
    cy.visit('/dashboard');
    cy.checkA11y();
  });

  it('Login form should be accessible', () => {
    cy.visit('/login');
    cy.checkA11y();
    
    // Check form elements
    cy.get('label[for="email"]').should('exist');
    cy.get('input[id="email"]').should('have.attr', 'type', 'email');
    cy.get('button[type="submit"]').should('exist');
  });

  it('Navigation should be accessible', () => {
    cy.checkA11y('nav');
    
    // Check keyboard navigation
    cy.get('nav a').first().focus();
    cy.get('body').tab();
    cy.get('nav a').first().should('be.focused');
  });

  it('Modal should trap focus and be accessible', () => {
    cy.visit('/');
    cy.get('[data-testid="open-modal"]').click();
    
    // Check modal accessibility
    cy.get('[role="dialog"]').should('be.visible');
    cy.checkA11y('[role="dialog"]');
    
    // Check focus trap
    cy.get('[role="dialog"] button').first().focus();
    cy.get('body').tab();
    cy.get('[role="dialog"] button').last().should('be.focused');
    
    cy.get('[role="dialog"] button').last().focus();
    cy.get('body').tab({ shift: true });
    cy.get('[role="dialog"] button').first().should('be.focused');
  });
});
```

### 3. Pa11y Testing Script

```javascript
// pa11y-ci.js
const pa11y = require('pa11y');
const fs = require('fs');

const pages = [
  'http://localhost:3000',
  'http://localhost:3000/dashboard',
  'http://localhost:3000/marketplace',
  'http://localhost:3000/login',
  'http://localhost:3000/register'
];

async function runPa11yTests() {
  const results = [];
  
  for (const url of pages) {
    try {
      console.log(`Testing ${url}...`);
      const result = await pa11y(url, {
        standard: 'WCAG2AA',
        timeout: 60000,
        reporters: ['cli', 'json']
      });
      
      results.push({
        url,
        issues: result.issues.length,
        data: result
      });
      
      if (result.issues.length > 0) {
        console.error(`❌ Found ${result.issues.length} accessibility issues on ${url}`);
        result.issues.forEach(issue => {
          console.error(`  - ${issue.type}: ${issue.message} (${issue.code})`);
        });
      } else {
        console.log(`✅ ${url} passed accessibility tests`);
      }
    } catch (error) {
      console.error(`❌ Error testing ${url}:`, error.message);
      results.push({
        url,
        error: error.message
      });
    }
  }
  
  // Save results to file
  fs.writeFileSync(
    'accessibility-report.json',
    JSON.stringify(results, null, 2)
  );
  
  // Exit with error code if any issues found
  const totalIssues = results.reduce((sum, result) => {
    return sum + (result.issues || 0);
  }, 0);
  
  if (totalIssues > 0) {
    console.error(`❌ Found ${totalIssues} total accessibility issues`);
    process.exit(1);
  }
  
  console.log('✅ All pages passed accessibility tests');
}

runPa11yTests();
```

## Manual Testing Procedures

### 4. Manual Testing Checklist

```markdown
# Accessibility Manual Testing Checklist

## Keyboard Navigation
- [ ] Tab order is logical and follows visual layout
- [ ] All interactive elements are keyboard accessible
- [ ] Focus is visible on all focusable elements
- [ ] No keyboard traps (can tab in and out of all areas)
- [ ] Custom focus indicators are visible
- [ ] Escape key closes modals/dropdowns
- [ ] Arrow keys work in menus and lists
- [ ] Space/Enter activates buttons and links
- [ ] Skip links work properly
- [ ] Focus management after dynamic content updates

## Screen Reader Compatibility
- [ ] Page title is descriptive and unique
- [ ] Headings structure is logical (h1 > h2 > h3)
- [ ] Form labels are properly associated
- [ ] Required fields are marked and announced
- [ ] Error messages are announced
- [ ] Form validation is announced
- [ ] Dynamic content updates are announced
- [ ] Images have appropriate alt text
- [ ] Decorative images are marked appropriately
- [ ] Complex data tables have headers
- [ ] Links have descriptive text
- [ ] Button purposes are clear
- [ ] ARIA landmarks are used correctly

## Visual and Motor Disabilities
- [ ] Text can be resized to 200% without loss of functionality
- [ ] Color is not the only way to convey information
- [ ] Contrast ratio meets WCAG AA standards (4.5:1 for normal text)
- [ ] Large text contrast ratio meets standards (3:1)
- [ ] Interactive elements have minimum 44x44px touch targets
- [ ] Content is readable at 320px width
- [ ] Horizontal scrolling is not required
- [ ] Focus order matches visual order

## Cognitive Disabilities
- [ ] Instructions are clear and available before form fields
- [ ] Error messages are helpful and specific
- [ ] Consistent navigation throughout the site
- [ ] Consistent design and interactions
- [ ] Page sections have clear purposes
- [ ] Complex language is avoided or explained

## Forms and User Input
- [ ] All form fields have labels
- [ ] Required fields are marked
- [ ] Error states are visually and programmatically indicated
- [ ] Help text is associated with form fields
- [ ] Form validation occurs on submit and field blur
- [ ] Users can correct form errors easily
- [ ] Password fields are properly masked
- [ ] Multi-step forms show progress

## Dynamic Content
- [ ] Loading states are announced
- [ ] Error states are announced
- [ ] Success messages are announced
- [ ] Live regions are used for dynamic updates
- [ ] Accordions/collapsible content is accessible
- [ ] Tabs are keyboard accessible
- [ ] Carousels/sliders are accessible
- [ ] Tooltips are accessible
- [ ] Dropdown menus are accessible

## Media and Alternatives
- [ ] Images have alt text
- [ ] Video has captions
- [ ] Audio has transcripts
- [ ] Video/audio controls are accessible
- [ ] Pre-recorded media has text alternatives
- [ ] Live media has real-time captions
```

### 5. Manual Testing Scripts

```javascript
// tests/manual/contrast-test.js
const fs = require('fs');
const path = require('path');

// Colors from your design system
const colors = {
  primary: '#667eea',
  secondary: '#764ba2',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  text: {
    primary: '#1f2937',
    secondary: '#6b7280',
    disabled: '#9ca3af',
    inverse: '#ffffff'
  },
  background: {
    primary: '#ffffff',
    secondary: '#f9fafb',
    dark: '#1f2937'
  }
};

// WCAG contrast ratio calculations
function luminance(rgb) {
  const [r, g, b] = rgb.map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground, background) {
  const fg = luminance(foreground);
  const bg = luminance(background);
  const lighter = Math.max(fg, bg);
  const darker = Math.min(fg, bg);
  return (lighter + 0.05) / (darker + 0.05);
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : null;
}

// Test color combinations
function testColorCombinations() {
  const results = [];
  
  for (const [textType, textColor] of Object.entries(colors.text)) {
    for (const [bgType, bgColor] of Object.entries(colors.background)) {
      const textRgb = hexToRgb(textColor);
      const bgRgb = hexToRgb(bgColor);
      
      if (textRgb && bgRgb) {
        const ratio = contrastRatio(textRgb, bgRgb);
        const passesAA = ratio >= 4.5;
        const passesAAA = ratio >= 7;
        const passesLargeTextAA = ratio >= 3;
        const passesLargeTextAAA = ratio >= 4.5;
        
        results.push({
          textColor: textType,
          backgroundColor: bgType,
          ratio: ratio.toFixed(2),
          passes: {
            'AA Normal': passesAA,
            'AAA Normal': passesAAA,
            'AA Large': passesLargeTextAA,
            'AAA Large': passesLargeTextAAA
          }
        });
      }
    }
  }
  
  // Generate report
  let report = '# Color Contrast Report\n\n';
  report += '## Failed Combinations\n\n';
  
  results.forEach(result => {
    const failed = Object.entries(result.passes).filter(([key, passes]) => !passes);
    if (failed.length > 0) {
      report += `### ${result.textColor} on ${result.backgroundColor}\n`;
      report += `Contrast Ratio: ${result.ratio}\n\n`;
      report += 'Failed Tests:\n';
      failed.forEach(([test, passes]) => {
        report += `- ${test}: FAILED\n`;
      });
      report += '\n';
    }
  });
  
  // Save report
  fs.writeFileSync(path.join(__dirname, '../reports/contrast-report.md'), report);
  console.log('Contrast report generated: tests/reports/contrast-report.md');
}

testColorCombinations();
```

## Screen Reader Testing

### 6. Screen Reader Testing Guide

```markdown
# Screen Reader Testing Guide

## Testing Environment Setup

### NVDA (Windows - Free)
1. Download from https://www.nvaccess.org/download/
2. Install NVDA
3. Start NVDA with Ctrl + Alt + N
4. Test with Firefox (best compatibility)

### JAWS (Windows - Paid)
1. Download trial from https://www.freedomscientific.com/products/software/jaws/
2. Install JAWS
3. Start JAWS with Insert + F7

### VoiceOver (macOS - Built-in)
1. Enable VoiceOver: Cmd + F5
2. Control: VO + Command + H
3. Navigate: VO + Arrow keys

### Testing Procedures

## Basic Navigation
1. Navigate through page by headings
   - NVDA: Insert + F7, select Headings
   - JAWS: Insert + F5, select Headings
   - VoiceOver: VO + Command + H

2. Navigate through landmarks
   - NVDA: Insert + F7, select Landmarks
   - JAWS: Insert + F5, select Landmarks
   - VoiceOver: VO + U, then arrow through regions

3. Navigate through links
   - NVDA: Insert + F7, select Links
   - JAWS: Insert + F5, select Links
   - VoiceOver: VO + Command + L

4. Navigate through form fields
   - NVDA: Insert + F7, select Form Fields
   - JAWS: Insert + F5, select Form Fields
   - VoiceOver: VO + Command + J

## Form Testing
1. Fill out a form using only the keyboard
2. Check if required fields are announced
3. Verify error messages are read
4. Test form validation

## Dynamic Content Testing
1. Test AJAX content loading
2. Check if new content is announced
3. Verify loading states are communicated
4. Test modal dialogs

## Media Testing
1. Test image alt text
2. Check video accessibility
3. Verify audio descriptions
4. Test media controls
```

### 7. Screen Reader Testing Component

```javascript
// src/components/AccessibleContent.tsx
import React, { useEffect, useRef } from 'react';

// Component for testing with screen readers
export const AccessibilityTestComponent: React.FC = () => {
  const statusRef = useRef<HTMLDivElement>(null);

  // Simulate dynamic content for screen reader testing
  useEffect(() => {
    // Announce initial load
    announceToScreenReader('Page loaded successfully');

    // Simulate loading state
    setTimeout(() => {
      announceToScreenReader('Loading user data...');
    }, 1000);

    // Simulate data loaded
    setTimeout(() => {
      announceToScreenReader('User data loaded. Dashboard is ready.');
      if (statusRef.current) {
        statusRef.current.textContent = 'Dashboard loaded successfully';
      }
    }, 3000);
  }, []);

  const announceToScreenReader = (message: string) => {
    // Create or update live region
    const liveRegion = document.getElementById('sr-live-region') || 
      createLiveRegion();
    
    liveRegion.textContent = message;
    
    // Clear after announcement
    setTimeout(() => {
      liveRegion.textContent = '';
    }, 1000);
  };

  const createLiveRegion = () => {
    const liveRegion = document.createElement('div');
    liveRegion.id = 'sr-live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('class', 'sr-only');
    liveRegion.style.cssText = `
      position: absolute;
      left: -10000px;
      width: 1px;
      height: 1px;
      overflow: hidden;
    `;
    
    document.body.appendChild(liveRegion);
    return liveRegion;
  };

  return (
    <div>
      {/* Live region for announcements */}
      <div 
        id="sr-live-region" 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
      />
      
      {/* Status updates */}
      <div 
        ref={statusRef}
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        Initializing...
      </div>

      {/* Test content */}
      <main>
        <h1>Accessibility Test Page</h1>
        
        <section aria-labelledby="form-section">
          <h2 id="form-section">Test Form</h2>
          <form>
            <div>
              <label htmlFor="test-input">
                Test Input Field
                <span aria-label="required"> *</span>
              </label>
              <input 
                id="test-input" 
                type="text" 
                required
                aria-describedby="test-help"
              />
              <div id="test-help">
                This is help text for screen reader users
              </div>
            </div>
            
            <button type="submit">Submit Test</button>
          </form>
        </section>

        <section aria-labelledby="interactive-section">
          <h2 id="interactive-section">Interactive Elements</h2>
          
          <button 
            aria-describedby="button-help"
            onClick={() => announceToScreenReader('Button clicked')}
          >
            Test Button
          </button>
          <div id="button-help">
            Clicking this button will announce feedback to screen readers
          </div>

          <details>
            <summary>Accessible Disclosure Widget</summary>
            <p>This content is hidden until the summary is expanded.</p>
          </details>
        </section>
      </main>
    </div>
  );
};

// Styles for screen reader only content
export const srOnlyStyles = `
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .sr-only-focusable:focus {
    position: static;
    width: auto;
    height: auto;
    padding: inherit;
    margin: inherit;
    overflow: visible;
    clip: auto;
    white-space: normal;
  }
`;
```

## CI/CD Integration

### 8. GitHub Actions Workflow

```yaml
# .github/workflows/accessibility.yml
name: Accessibility Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  accessibility:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build application
      run: npm run build
      env:
        CI: false
        
    - name: Start application
      run: npm run preview &
      
    - name: Wait for application to start
      run: npx wait-on http://localhost:4173
      
    - name: Run Pa11y accessibility tests
      run: |
        npm install -g pa11y-ci
        pa11y-ci --sitemap http://localhost:4173/sitemap.xml || true
      continue-on-error: true
      
    - name: Run Lighthouse accessibility audit
      run: |
        npm install -g lighthouse
        lighthouse http://localhost:4173 \
          --only-categories=accessibility \
          --chrome-flags="--headless --no-sandbox" \
          --output-path=./lighthouse-accessibility.json \
          --output=json
          
    - name: Upload accessibility report
      uses: actions/upload-artifact@v3
      if: always()
      with:
        name: accessibility-report
        path: |
          lighthouse-accessibility.json
          accessibility-report.json
          
    - name: Comment PR with results
      if: github.event_name == 'pull_request'
      uses: actions/github-script@v6
      with:
        script: |
          const fs = require('fs');
          
          let comment = '## Accessibility Test Results\n\n';
          
          try {
            const report = JSON.parse(fs.readFileSync('lighthouse-accessibility.json', 'utf8'));
            const score = report.categories.accessibility.score * 100;
            comment += `**Lighthouse Accessibility Score: ${score}/100**\n\n`;
            
            if (score >= 90) {
              comment += '✅ Great! Your application has good accessibility.\n';
            } else if (score >= 50) {
              comment += '⚠️  Your application has some accessibility issues that should be addressed.\n';
            } else {
              comment += '❌ Your application has significant accessibility issues that must be fixed.\n';
            }
            
            comment += '\n';
            comment += '<details><summary>View Details</summary>';
            comment += '<pre>' + JSON.stringify(report.audits, null, 2) + '</pre>';
            comment += '</details>';
            
          } catch (error) {
            comment += 'Could not load accessibility report.\n';
          }
          
          github.rest.issues.createComment({
            issue_number: context.issue.number,
            owner: context.repo.owner,
            repo: context.repo.repo,
            body: comment
          });
```

## Accessibility Component Library

### 9. Accessible Component Examples

```javascript
// src/components/AccessibleButton.tsx
import React from 'react';

interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
}

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText = 'Loading...',
  children,
  disabled,
  className = '',
  ...props
}) => {
  const baseClasses = 'font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
  
  return (
    <button
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-describedby={loading ? `${props.id || 'button'}-loading` : undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className="sr-only">{loadingText}</span>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
};

// src/components/AccessibleModal.tsx
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md'
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      // Store the element that was focused before opening
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Focus the modal
      if (modalRef.current) {
        modalRef.current.focus();
      }
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll
      document.body.style.overflow = '';
      
      // Return focus to previous element
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Keyboard event handling
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        onClose();
      }

      // Trap focus within modal
      if (event.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements && focusableElements.length > 0) {
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

          if (event.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus();
              event.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus();
              event.preventDefault();
            }
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl'
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          ref={modalRef}
          className={`relative bg-white rounded-lg shadow-xl ${sizeClasses[size]} w-full`}
          tabIndex={-1}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-lg font-medium text-gray-900" id="modal-title">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md p-1"
              aria-label="Close modal"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          
          {/* Content */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
```

This comprehensive accessibility testing framework ensures your frontend application meets WCAG guidelines and provides an inclusive experience for all users.