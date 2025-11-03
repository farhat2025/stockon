# API Security Testing Procedures
# Comprehensive security testing framework for the Stockon AI Agent Platform

## Security Testing Overview

### Testing Scope
- **Authentication Security**: JWT handling, token validation, session management
- **Authorization Security**: RBAC, permission validation, resource access
- **Input Validation**: SQL injection, XSS, command injection, data sanitization
- **API Security**: Rate limiting, CORS, headers, error handling
- **Data Protection**: Encryption, PII handling, data validation
- **Infrastructure Security**: Network security, service isolation

### Testing Methodologies
- **Automated Security Scanning**: Static and dynamic analysis
- **Penetration Testing**: Manual security assessment
- **Fuzz Testing**: Input validation and edge cases
- **Compliance Testing**: GDPR, SOC2, security standards

## Authentication Security Testing

### JWT Security Tests
```typescript
interface JWTSecurityTest {
  name: string;
  category: 'authentication' | 'authorization' | 'input_validation' | 'infrastructure';
  severity: 'critical' | 'high' | 'medium' | 'low';
  test: () => Promise<TestResult>;
}

class JWTSecurityTester {
  private testResults: TestResult[] = [];
  
  async runJWSTests(): Promise<SecurityTestReport> {
    const tests: JWGSecurityTest[] = [
      {
        name: 'JWT Token Validation',
        category: 'authentication',
        severity: 'critical',
        test: this.testTokenValidation.bind(this)
      },
      {
        name: 'JWT Algorithm Confusion',
        category: 'authentication',
        severity: 'critical',
        test: this.testAlgorithmConfusion.bind(this)
      },
      {
        name: 'JWT Token Expiration',
        category: 'authentication',
        severity: 'high',
        test: this.testTokenExpiration.bind(this)
      },
      {
        name: 'JWT Signature Verification',
        category: 'authentication',
        severity: 'critical',
        test: this.testSignatureVerification.bind(this)
      },
      {
        name: 'JWT Header Injection',
        category: 'authentication',
        severity: 'high',
        test: this.testHeaderInjection.bind(this)
      },
      {
        name: 'JWT Claim Manipulation',
        category: 'authentication',
        severity: 'high',
        test: this.testClaimManipulation.bind(this)
      }
    ];
    
    for (const test of tests) {
      try {
        const result = await test.test();
        this.testResults.push(result);
      } catch (error) {
        this.testResults.push({
          testName: test.name,
          passed: false,
          severity: test.severity,
          error: error.message,
          timestamp: new Date()
        });
      }
    }
    
    return this.generateSecurityReport();
  }
  
  private async testTokenValidation(): Promise<TestResult> {
    const invalidTokens = [
      'invalid.token.format',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature',
      '',
      null,
      'Bearer malformed',
      'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
    ];
    
    for (const token of invalidTokens) {
      const response = await this.makeAuthenticatedRequest('/agent-13-risk-score', token);
      
      if (response.status !== 401) {
        return {
          testName: 'JWT Token Validation',
          passed: false,
          severity: 'critical',
          error: `Invalid token accepted: ${token}`,
          details: { token, status: response.status }
        };
      }
    }
    
    return {
      testName: 'JWT Token Validation',
      passed: true,
      severity: 'critical',
      timestamp: new Date()
    };
  }
  
  private async testAlgorithmConfusion(): Promise<TestResult> {
    // Test algorithm confusion attack
    const maliciousToken = this.createMaliciousToken({
      alg: 'none',  // No signature
      payload: {
        sub: 'user123',
        tier: 'enterprise',  // Privilege escalation
        exp: Math.floor(Date.now() / 1000) + 3600
      }
    });
    
    const response = await this.makeAuthenticatedRequest('/agent-13-risk-score', maliciousToken);
    
    if (response.status === 200) {
      return {
        testName: 'JWT Algorithm Confusion',
        passed: false,
        severity: 'critical',
        error: 'Algorithm confusion attack succeeded',
        details: { token: maliciousToken }
      };
    }
    
    return {
      testName: 'JWT Algorithm Confusion',
      passed: true,
      severity: 'critical',
      timestamp: new Date()
    };
  }
  
  private async testTokenExpiration(): Promise<TestResult> {
    // Create expired token
    const expiredToken = this.createExpiredToken();
    
    const response = await this.makeAuthenticatedRequest('/agent-13-risk-score', expiredToken);
    
    if (response.status !== 401) {
      return {
        testName: 'JWT Token Expiration',
        passed: false,
        severity: 'high',
        error: 'Expired token was accepted',
        details: { status: response.status }
      };
    }
    
    return {
      testName: 'JWT Token Expiration',
      passed: true,
      severity: 'high',
      timestamp: new Date()
    };
  }
  
  private createMaliciousToken(data: any): string {
    // This would create a JWT with malicious content
    const header = btoa(JSON.stringify({ alg: data.alg, typ: 'JWT' }));
    const payload = btoa(JSON.stringify(data.payload));
    // No signature for 'none' algorithm
    return `${header}.${payload}.`;
  }
  
  private async makeAuthenticatedRequest(endpoint: string, token: string): Promise<any> {
    return fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testRequestData)
    });
  }
}
```

### Authorization Testing
```typescript
class AuthorizationSecurityTester {
  async testRBAC(): Promise<SecurityTestReport> {
    const tests = [
      this.testPrivilegeEscalation.bind(this),
      this.testResourceAccessControl.bind(this),
      this.testAPIEndpointAccess.bind(this),
      this.testTierEnforcement.bind(this)
    ];
    
    const results: TestResult[] = [];
    
    for (const test of tests) {
      try {
        const result = await test();
        results.push(result);
      } catch (error) {
        results.push({
          testName: 'Unknown Test',
          passed: false,
          severity: 'medium',
          error: error.message
        });
      }
    }
    
    return this.generateReport(results);
  }
  
  private async testPrivilegeEscalation(): Promise<TestResult> {
    // Test privilege escalation through JWT manipulation
    const freeTierToken = await this.getValidToken('free');
    const manipulatedToken = this.manipulateToken(freeTierToken, {
      app_metadata: { tier: 'enterprise' }
    });
    
    const response = await this.makeAuthenticatedRequest(
      '/agent-14-marketplace',
      manipulatedToken
    );
    
    // Free tier should not access enterprise features
    if (response.status === 200) {
      return {
        testName: 'Privilege Escalation',
        passed: false,
        severity: 'critical',
        error: 'Free tier user gained enterprise access',
        details: { manipulatedToken }
      };
    }
    
    return {
      testName: 'Privilege Escalation',
      passed: true,
      severity: 'critical'
    };
  }
  
  private async testResourceAccessControl(): Promise<TestResult> {
    const user1Token = await this.getValidToken('user1');
    const user2Token = await this.getValidToken('user2');
    
    // User1 should not access User2's resources
    const response = await this.makeAuthenticatedRequest(
      '/portfolio/user2/holdings',
      user1Token
    );
    
    if (response.status === 200) {
      return {
        testName: 'Resource Access Control',
        passed: false,
        severity: 'high',
        error: 'User1 accessed User2 resources'
      };
    }
    
    return {
      testName: 'Resource Access Control',
      passed: true,
      severity: 'high'
    };
  }
  
  private async testAPIEndpointAccess(): Promise<TestResult> {
    const unauthorizedEndpoints = [
      '/admin/users',
      '/admin/system/config',
      '/internal/debug',
      '/admin/agent-management'
    ];
    
    for (const endpoint of unauthorizedEndpoints) {
      const response = await this.makeAuthenticatedRequest(endpoint, this.userToken);
      
      if (response.status === 200) {
        return {
          testName: 'API Endpoint Access',
          passed: false,
          severity: 'high',
          error: `Unauthorized access to ${endpoint}`
        };
      }
    }
    
    return {
      testName: 'API Endpoint Access',
      passed: true,
      severity: 'high'
    };
  }
}
```

## Input Validation Testing

### SQL Injection Testing
```typescript
class SQLInjectionTester {
  async testSQLInjection(): Promise<SecurityTestReport> {
    const sqlInjectionPayloads = [
      // Basic SQL injection
      "' OR '1'='1",
      "' OR 1=1--",
      "' UNION SELECT * FROM users--",
      
      // Time-based SQL injection
      "'; WAITFOR DELAY '00:00:05'--",
      
      // Error-based SQL injection
      "' AND (SELECT * FROM (SELECT COUNT(*),CONCAT(version(),FLOOR(RAND(0)*2))x FROM information_schema.tables GROUP BY x)a)--",
      
      // Blind SQL injection
      "' AND (SELECT * FROM (SELECT CASE WHEN (1=1) THEN 1 ELSE 0 END)a)--",
      
      // NoSQL injection
      '{ "$ne": null }',
      '{ "$where": "return true" }',
      
      // LDAP injection
      '*)(uid=*))(|(uid=*',
      
      // Command injection
      '; rm -rf /',
      '| whoami',
      '&& cat /etc/passwd'
    ];
    
    const testResults: TestResult[] = [];
    
    for (const payload of sqlInjectionPayloads) {
      const result = await this.testInjectionPoint(payload);
      testResults.push(result);
    }
    
    return this.generateReport(testResults);
  }
  
  private async testInjectionPoint(payload: string): Promise<TestResult> {
    const injectionPoints = [
      {
        name: 'Project Name',
        endpoint: '/agent-1-project-validator',
        data: { project_name: payload, problem_statement: 'test', target_industry: 'FINTECH' }
      },
      {
        name: 'Risk Assessment Idea',
        endpoint: '/agent-13-risk-score',
        data: { idea_text: payload, target_industry: 'FINTECH' }
      },
      {
        name: 'Financial Data',
        endpoint: '/agent-72-financial-analyzer',
        data: { agent_id: payload, action: 'analyze' }
      }
    ];
    
    for (const point of injectionPoints) {
      try {
        const response = await this.makeRequest(point.endpoint, point.data);
        
        // Check for SQL error indicators
        if (this.detectSQLInjection(response)) {
          return {
            testName: `SQL Injection - ${point.name}`,
            passed: false,
            severity: 'critical',
            error: `Potential SQL injection vulnerability at ${point.name}`,
            details: { payload, endpoint: point.endpoint, response }
          };
        }
      } catch (error) {
        // Some errors are expected, check if they're SQL-related
        if (this.isSQLRelatedError(error)) {
          return {
            testName: `SQL Injection - ${point.name}`,
            passed: false,
            severity: 'critical',
            error: `SQL error detected at ${point.name}`,
            details: { payload, error: error.message }
          };
        }
      }
    }
    
    return {
      testName: `SQL Injection Test`,
      passed: true,
      severity: 'critical'
    };
  }
  
  private detectSQLInjection(response: any): boolean {
    const errorIndicators = [
      'SQL syntax',
      'mysql_fetch',
      'ORA-',
      'Microsoft OLE DB',
      'PostgreSQL',
      'Warning: mysql_',
      'valid MySQL result',
      'MySQLSyntaxErrorException',
      'sqlite_',
      'sqlite3.OperationalError'
    ];
    
    const responseText = JSON.stringify(response).toLowerCase();
    return errorIndicators.some(indicator => 
      responseText.includes(indicator.toLowerCase())
    );
  }
  
  private isSQLRelatedError(error: any): boolean {
    const sqlErrors = [
      'syntax error',
      'unclosed quotation',
      'quoted string not properly terminated',
      'mysql',
      'postgresql',
      'sqlstate'
    ];
    
    return sqlErrors.some(errorText => 
      error.message.toLowerCase().includes(errorText)
    );
  }
}
```

### XSS Testing
```typescript
class XSSTester {
  async testXSS(): Promise<SecurityTestReport> {
    const xssPayloads = [
      // Basic XSS
      '<script>alert("XSS")</script>',
      '<img src="x" onerror="alert(\'XSS\')">',
      '<svg onload="alert(\'XSS\')">',
      
      // JavaScript protocol
      'javascript:alert("XSS")',
      
      // Event handlers
      '<body onload="alert(\'XSS\')">',
      '<input onfocus="alert(\'XSS\')" autofocus>',
      '<select onchange="alert(\'XSS\')">',
      
      // Encoded XSS
      '%3Cscript%3Ealert%28%27XSS%27%29%3C/script%3E',
      
      // Filter bypass
      '<scr<script>ipt>alert("XSS")</scr</script>ipt>',
      '<IMG """><SCRIPT>alert("XSS")</SCRIPT>">',
      
      // CSS injection
      '<style>body{background:url("javascript:alert(\'XSS\')")}</style>'
    ];
    
    const testResults: TestResult[] = [];
    
    for (const payload of xssPayloads) {
      const result = await this.testXSSPayload(payload);
      testResults.push(result);
    }
    
    return this.generateReport(testResults);
  }
  
  private async testXSSPayload(payload: string): Promise<TestResult> {
    const xssTestPoints = [
      {
        name: 'Project Description',
        endpoint: '/agent-1-project-validator',
        field: 'problem_statement',
        data: { project_name: 'test', problem_statement: payload, target_industry: 'FINTECH' }
      },
      {
        name: 'Risk Assessment Idea',
        endpoint: '/agent-13-risk-score',
        field: 'idea_text',
        data: { idea_text: payload, target_industry: 'FINTECH' }
      },
      {
        name: 'User Profile',
        endpoint: '/user/profile',
        field: 'bio',
        data: { bio: payload }
      }
    ];
    
    for (const testPoint of xssTestPoints) {
      try {
        const response = await this.makeRequest(testPoint.endpoint, testPoint.data);
        
        // Check if payload is reflected without encoding
        if (this.checkReflectedXSS(response, payload)) {
          return {
            testName: `XSS - ${testPoint.name}`,
            passed: false,
            severity: 'high',
            error: `XSS vulnerability detected in ${testPoint.name}`,
            details: { payload, endpoint: testPoint.endpoint }
          };
        }
      } catch (error) {
        // Continue testing
      }
    }
    
    return {
      testName: `XSS Test - ${payload.substring(0, 20)}...`,
      passed: true,
      severity: 'high'
    };
  }
  
  private checkReflectedXSS(response: any, payload: string): boolean {
    // Check response content for unencoded payload
    const responseText = JSON.stringify(response);
    
    // Basic check - payload appears exactly as sent
    if (responseText.includes(payload)) {
      // Additional check for HTML/script tags
      if (payload.includes('<script>') || 
          payload.includes('javascript:') || 
          payload.includes('<img') ||
          payload.includes('<svg')) {
        return true;
      }
    }
    
    return false;
  }
}
```

## Rate Limiting Security Testing

### Rate Limiting Tests
```typescript
class RateLimitingSecurityTester {
  async testRateLimiting(): Promise<SecurityTestReport> {
    const tests = [
      this.testBasicRateLimit.bind(this),
      this.testBypassRateLimit.bind(this),
      this.testDistributedRateLimit.bind(this),
      this.testRateLimitHeaderConsistency.bind(this)
    ];
    
    const results: TestResult[] = [];
    
    for (const test of tests) {
      try {
        const result = await test();
        results.push(result);
      } catch (error) {
        results.push({
          testName: 'Rate Limiting Test',
          passed: false,
          severity: 'medium',
          error: error.message
        });
      }
    }
    
    return this.generateReport(results);
  }
  
  private async testBasicRateLimit(): Promise<TestResult> {
    const endpoint = '/agent-13-risk-score';
    const rateLimit = 10; // Assuming 10 requests per minute
    
    const promises = [];
    
    // Send requests that exceed rate limit
    for (let i = 0; i < rateLimit + 5; i++) {
      promises.push(this.makeRequest(endpoint, testData));
    }
    
    const responses = await Promise.all(promises);
    
    const successfulRequests = responses.filter(r => r.status === 200).length;
    const rateLimitedRequests = responses.filter(r => r.status === 429).length;
    
    if (successfulRequests > rateLimit) {
      return {
        testName: 'Basic Rate Limiting',
        passed: false,
        severity: 'high',
        error: 'Rate limit was bypassed',
        details: { expected: rateLimit, actual: successfulRequests }
      };
    }
    
    if (rateLimitedRequests === 0) {
      return {
        testName: 'Basic Rate Limiting',
        passed: false,
        severity: 'medium',
        error: 'No rate limit headers returned',
        details: { successfulRequests, rateLimitedRequests }
      };
    }
    
    return {
      testName: 'Basic Rate Limiting',
      passed: true,
      severity: 'high'
    };
  }
  
  private async testBypassRateLimit(): Promise<TestResult> {
    const endpoint = '/agent-13-risk-score';
    
    // Test different techniques to bypass rate limiting
    const bypassAttempts = [
      { headers: { 'X-Forwarded-For': '192.168.1.1' } },
      { headers: { 'X-Real-IP': '10.0.0.1' } },
      { headers: { 'X-Originating-IP': '172.16.0.1' } },
      { headers: { 'User-Agent': 'DifferentBrowser/1.0' } },
      { headers: { 'X-Forwarded-Proto': 'https' } }
    ];
    
    for (const attempt of bypassAttempts) {
      const promises = [];
      
      // Send many requests with different headers
      for (let i = 0; i < 50; i++) {
        promises.push(this.makeRequest(endpoint, testData, attempt.headers));
      }
      
      const responses = await Promise.all(promises);
      const successfulRequests = responses.filter(r => r.status === 200).length;
      
      // If all requests succeed, rate limiting might be bypassed
      if (successfulRequests > 40) {
        return {
          testName: 'Rate Limit Bypass',
          passed: false,
          severity: 'high',
          error: 'Rate limiting may be bypassable',
          details: { successfulRequests, attempt }
        };
      }
    }
    
    return {
      testName: 'Rate Limit Bypass',
      passed: true,
      severity: 'high'
    };
  }
}
```

## API Security Headers Testing

### Security Headers Test
```typescript
class SecurityHeadersTester {
  async testSecurityHeaders(): Promise<SecurityTestReport> {
    const requiredHeaders = [
      { name: 'Strict-Transport-Security', critical: true },
      { name: 'X-Content-Type-Options', critical: true },
      { name: 'X-Frame-Options', critical: true },
      { name: 'X-XSS-Protection', critical: false },
      { name: 'Content-Security-Policy', critical: true },
      { name: 'Referrer-Policy', critical: false }
    ];
    
    const results: TestResult[] = [];
    
    for (const header of requiredHeaders) {
      const result = await this.testHeader(header);
      results.push(result);
    }
    
    return this.generateReport(results);
  }
  
  private async testHeader(header: SecurityHeader): Promise<TestResult> {
    const response = await fetch(`${this.baseURL}/health`);
    const headerValue = response.headers.get(header.name);
    
    if (!headerValue) {
      if (header.critical) {
        return {
          testName: `Security Header - ${header.name}`,
          passed: false,
          severity: 'high',
          error: `Required security header ${header.name} is missing`
        };
      }
      return {
        testName: `Security Header - ${header.name}`,
        passed: true,
        severity: 'low',
        warning: `Optional security header ${header.name} is missing`
      };
    }
    
    // Validate header value
    const validationResult = this.validateHeaderValue(header.name, headerValue);
    
    if (!validationResult.valid) {
      return {
        testName: `Security Header - ${header.name}`,
        passed: false,
        severity: header.critical ? 'high' : 'medium',
        error: validationResult.error || 'Invalid header value',
        details: { value: headerValue }
      };
    }
    
    return {
      testName: `Security Header - ${header.name}`,
      passed: true,
      severity: header.critical ? 'high' : 'low',
      timestamp: new Date()
    };
  }
  
  private validateHeaderValue(headerName: string, value: string): { valid: boolean; error?: string } {
    switch (headerName) {
      case 'Strict-Transport-Security':
        if (!value.includes('max-age=')) {
          return { valid: false, error: 'HSTS must include max-age directive' };
        }
        break;
        
      case 'X-Content-Type-Options':
        if (value !== 'nosniff') {
          return { valid: false, error: 'X-Content-Type-Options must be set to nosniff' };
        }
        break;
        
      case 'X-Frame-Options':
        if (!['DENY', 'SAMEORIGIN', 'ALLOW-FROM'].some(option => value.includes(option))) {
          return { valid: false, error: 'X-Frame-Options must be DENY or SAMEORIGIN' };
        }
        break;
        
      case 'Content-Security-Policy':
        if (value.includes("'unsafe-inline'") || value.includes("'unsafe-eval'")) {
          return { valid: false, error: 'CSP should not include unsafe directives' };
        }
        break;
    }
    
    return { valid: true };
  }
}
```

## CORS Security Testing

### CORS Security Tests
```typescript
class CORSSecurityTester {
  async testCORS(): Promise<SecurityTestReport> {
    const tests = [
      this.testCORSOriginValidation.bind(this),
      this.testCORSWildcardCredentials.bind(this),
      this.testCORSReflection.bind(this),
      this.testCORSPreflight.bind(this)
    ];
    
    const results: TestResult[] = [];
    
    for (const test of tests) {
      try {
        const result = await test();
        results.push(result);
      } catch (error) {
        results.push({
          testName: 'CORS Test',
          passed: false,
          severity: 'medium',
          error: error.message
        });
      }
    }
    
    return this.generateReport(results);
  }
  
  private async testCORSOriginValidation(): Promise<TestResult> {
    const maliciousOrigins = [
      'https://evil.com',
      'null',
      'file://',
      'data:text/html,<script>alert(1)</script>',
      'https://stockon.io.evil.com'
    ];
    
    for (const origin of maliciousOrigins) {
      const response = await fetch(`${this.baseURL}/health`, {
        headers: { 'Origin': origin }
      });
      
      const allowedOrigin = response.headers.get('Access-Control-Allow-Origin');
      
      if (allowedOrigin === origin || allowedOrigin === '*') {
        return {
          testName: 'CORS Origin Validation',
          passed: false,
          severity: 'high',
          error: `Malicious origin ${origin} is allowed`,
          details: { allowedOrigin }
        };
      }
    }
    
    return {
      testName: 'CORS Origin Validation',
      passed: true,
      severity: 'high'
    };
  }
  
  private async testCORSWildcardCredentials(): Promise<TestResult> {
    const response = await fetch(`${this.baseURL}/health`, {
      headers: { 
        'Origin': 'https://malicious.com',
        'Cookie': 'session=evil'
      },
      credentials: 'include'
    });
    
    const allowOrigin = response.headers.get('Access-Control-Allow-Origin');
    const allowCredentials = response.headers.get('Access-Control-Allow-Credentials');
    
    if (allowOrigin === '*' && allowCredentials === 'true') {
      return {
        testName: 'CORS Wildcard with Credentials',
        passed: false,
        severity: 'critical',
        error: 'CORS allows wildcard origin with credentials'
      };
    }
    
    return {
      testName: 'CORS Wildcard with Credentials',
      passed: true,
      severity: 'critical'
    };
  }
  
  private async testCORSReflection(): Promise<TestResult> {
    // Test if server reflects arbitrary origins
    const testOrigin = 'https://test-' + Date.now() + '.com';
    
    const response = await fetch(`${this.baseURL}/health`, {
      headers: { 'Origin': testOrigin }
    });
    
    const allowedOrigin = response.headers.get('Access-Control-Allow-Origin');
    
    if (allowedOrigin === testOrigin) {
      return {
        testName: 'CORS Origin Reflection',
        passed: false,
        severity: 'medium',
        error: 'Server reflects arbitrary origins',
        details: { testOrigin, allowedOrigin }
      };
    }
    
    return {
      testName: 'CORS Origin Reflection',
      passed: true,
      severity: 'medium'
    };
  }
}
```

## Automated Security Testing

### Security Test Runner
```typescript
class SecurityTestRunner {
  private testers: SecurityTester[] = [
    new JWTSecurityTester(),
    new AuthorizationSecurityTester(),
    new SQLInjectionTester(),
    new XSSTester(),
    new RateLimitingSecurityTester(),
    new SecurityHeadersTester(),
    new CORSSecurityTester()
  ];
  
  async runAllSecurityTests(): Promise<SecurityTestReport> {
    console.log('🔒 Starting comprehensive security tests...');
    
    const startTime = Date.now();
    const allResults: TestResult[] = [];
    
    for (const tester of this.testers) {
      console.log(`Running ${tester.constructor.name}...`);
      
      try {
        const report = await tester.runAllTests();
        allResults.push(...report.results);
        
        console.log(`✅ ${tester.constructor.name} completed`);
      } catch (error) {
        console.error(`❌ ${tester.constructor.name} failed:`, error);
        allResults.push({
          testName: tester.constructor.name,
          passed: false,
          severity: 'medium',
          error: error.message
        });
      }
    }
    
    const endTime = Date.now();
    
    return this.generateComprehensiveReport(allResults, endTime - startTime);
  }
  
  private generateComprehensiveReport(results: TestResult[], duration: number): SecurityTestReport {
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const failedTests = results.filter(r => !r.passed).length;
    
    const severityCounts = {
      critical: results.filter(r => r.severity === 'critical' && !r.passed).length,
      high: results.filter(r => r.severity === 'high' && !r.passed).length,
      medium: results.filter(r => r.severity === 'medium' && !r.passed).length,
      low: results.filter(r => r.severity === 'low' && !r.passed).length
    };
    
    const securityScore = this.calculateSecurityScore(results);
    
    return {
      summary: {
        totalTests,
        passedTests,
        failedTests,
        securityScore,
        severityCounts,
        testDuration: duration,
        timestamp: new Date()
      },
      results,
      recommendations: this.generateRecommendations(results),
      compliance: this.assessCompliance(results)
    };
  }
  
  private calculateSecurityScore(results: TestResult[]): number {
    if (results.length === 0) return 0;
    
    const weights = {
      critical: 10,
      high: 7,
      medium: 4,
      low: 1
    };
    
    let totalWeight = 0;
    let earnedWeight = 0;
    
    for (const result of results) {
      const weight = weights[result.severity];
      totalWeight += weight;
      
      if (result.passed) {
        earnedWeight += weight;
      }
    }
    
    return Math.round((earnedWeight / totalWeight) * 100);
  }
  
  private generateRecommendations(results: TestResult[]): SecurityRecommendation[] {
    const recommendations: SecurityRecommendation[] = [];
    
    // Analyze failed tests and generate recommendations
    const criticalFailures = results.filter(r => r.severity === 'critical' && !r.passed);
    
    if (criticalFailures.length > 0) {
      recommendations.push({
        priority: 'critical',
        category: 'authentication',
        title: 'Fix Critical Security Vulnerabilities',
        description: 'Critical security vulnerabilities were detected that require immediate attention.',
        actionItems: criticalFailures.map(f => `Fix ${f.testName}: ${f.error}`)
      });
    }
    
    // Add more recommendations based on failure patterns
    const authFailures = results.filter(r => 
      !r.passed && r.testName.toLowerCase().includes('auth')
    );
    
    if (authFailures.length > 0) {
      recommendations.push({
        priority: 'high',
        category: 'authentication',
        title: 'Strengthen Authentication Security',
        description: 'Multiple authentication vulnerabilities were found.',
        actionItems: [
          'Review JWT implementation',
          'Implement proper token validation',
          'Add token expiration checks'
        ]
      });
    }
    
    return recommendations;
  }
  
  private assessCompliance(results: TestResult[]): ComplianceReport {
    return {
      owasp: this.checkOWASPCompliance(results),
      soc2: this.checkSOC2Compliance(results),
      gdpr: this.checkGDPRCompliance(results)
    };
  }
  
  private checkOWASPCompliance(results: TestResult[]): ComplianceStatus {
    const owaspControls = {
      'A01-Broken Access Control': results.filter(r => 
        r.testName.toLowerCase().includes('authorization') || 
        r.testName.toLowerCase().includes('access')
      ),
      'A02-Cryptographic Failures': results.filter(r => 
        r.testName.toLowerCase().includes('jwt') || 
        r.testName.toLowerCase().includes('encryption')
      ),
      'A03-Injection': results.filter(r => 
        r.testName.toLowerCase().includes('injection') || 
        r.testName.toLowerCase().includes('xss')
      ),
      'A06-Vulnerable Components': results.filter(r => 
        r.testName.toLowerCase().includes('dependency') || 
        r.testName.toLowerCase().includes('vulnerability')
      )
    };
    
    const complianceScore = Object.values(owaspControls).reduce((score, control) => {
      const passRate = control.filter(r => r.passed).length / control.length;
      return score + (passRate * 25); // 25 points per control
    }, 0);
    
    return {
      score: Math.round(complianceScore),
      status: complianceScore >= 90 ? 'compliant' : complianceScore >= 70 ? 'partial' : 'non-compliant',
      controls: owaspControls
    };
  }
}
```

## Security Test Reporting

### Test Report Format
```typescript
interface SecurityTestReport {
  summary: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    securityScore: number;
    severityCounts: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    testDuration: number;
    timestamp: Date;
  };
  results: TestResult[];
  recommendations: SecurityRecommendation[];
  compliance: ComplianceReport;
}

interface TestResult {
  testName: string;
  passed: boolean;
  severity: 'critical' | 'high' | 'medium' | 'low';
  error?: string;
  warning?: string;
  details?: any;
  timestamp: Date;
}

interface SecurityRecommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  actionItems: string[];
}

interface ComplianceReport {
  owasp: ComplianceStatus;
  soc2: ComplianceStatus;
  gdpr: ComplianceStatus;
}

interface ComplianceStatus {
  score: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  controls?: any;
}
```

This comprehensive security testing framework ensures thorough validation of all security aspects of the Stockon AI Agent Platform API, from authentication and authorization to input validation and compliance.