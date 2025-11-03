# 🤖 Agent #13: Risk Score Agent Specifications

## الهدف الوظيفي (Functional Objective)
تقييم المخاطر الأولية للمشروع (Project Risk Assessment) بناءً على التحليل التقني، وحجم المخاطر، والاحتمالية، لتوليد درجة المخاطر الأولية (Initial Risk Score) وخطة إدارة المخاطر.

## المكون المعماري (Architecture Component)

### التكوين المطلوب للمبرمج (Implementation Configuration)

#### 1. العقل (LLM Core)
- **النموذج**: GPT-4 (لأفضل قدرات تحليل المخاطر المعقدة)
- **المهمة**: تحليل فكرة المشروع وتحديد المخاطر المحتملة (Technical, Market, Financial, Operational)

#### 2. الذاكرة (Memory/Database)
- **مصادر البيانات**: 
  - جدول Projects (قراءة فكرة المؤسس ومعلومات المشروع)
  - جدول Risk Patterns (قوائم المخاطر المحتملة حسب الصناعة)
  - جدول Industry Benchmarks (متوسط درجات المخاطر حسب الصناعة)

#### 3. الأدوات (Tools)
يجب تزويد الوكيل بهذه الأدوات الخارجية القابلة للاستدعاء:
- `get_risk_patterns(industry, project_type)`: للحصول على أنماط المخاطر حسب الصناعة
- `get_market_volatility(industry)`: للحصول على معدل تقلبات السوق
- `get_technical_complexity(project_description)`: لتقدير التعقيد التقني

#### 4. التخطيط/المنطق (Reasoning/Planning)
**سلسلة التفكير المطلوبة (Chain of Thought)**: يجب أن يتبع الوكيل المنطق التالي:

```
1. التحليل الأولي (Initial Analysis):
   - تحليل فكرة المشروع وتقسيمها إلى مخاطر محتملة
   - تصنيف المخاطر: Technical, Market, Financial, Operational

2. تقييم احتمالية المخاطر (Risk Probability Assessment):
   - استخدام البيانات التاريخية والمقارنات
   - حساب معدل احتمالية الحدوث لكل خطر

3. تقييم تأثير المخاطر (Risk Impact Assessment):
   - تحديد مستوى التأثير المحتمل (Low/Medium/High/Critical)
   - تقدير التكلفة الزمنية والمالية للتعامل مع المخاطر

4. حساب درجة المخاطر النهائية (Final Risk Score Calculation):
   - Risk Score = (Probability × Impact) × 100
   - تصنيف المخاطر: LOW (0-25), MEDIUM (26-50), HIGH (51-75), CRITICAL (76-100)

5. توليد خطة إدارة المخاطر (Risk Management Plan):
   - تحديد استراتيجيات التخفيف (Mitigation Strategies)
   - اقتراح حلول بديلة (Contingency Plans)
```

## واجهة API (API Interface)

### POST /api/projects/risk-assessment

#### Payload (الإرسال)
```json
{
  "project_name": "string",
  "problem_statement": "string",
  "solution_description": "string",
  "target_industry": "ECOMMERCE|FINTECH|HEALTHTECH|EDTECH|Other",
  "project_type": "WEB_APP|MOBILE_APP|API_SERVICE|CONSULTING|Other",
  "budget_range": "UNDER_10K|10K_50K|50K_100K|100K_PLUS",
  "timeline": "UNDER_3MONTHS|3_6MONTHS|6_12MONTHS|OVER_12MONTHS"
}
```

#### Response (الإرجاع)
```json
{
  "risk_score": "integer (0-100)",
  "risk_level": "LOW|MEDIUM|HIGH|CRITICAL",
  "risk_breakdown": {
    "technical_risks": [
      {
        "risk_type": "TECHNICAL_COMPLEXITY",
        "description": "string",
        "probability": "LOW|MEDIUM|HIGH",
        "impact": "LOW|MEDIUM|HIGH|CRITICAL",
        "mitigation_strategy": "string"
      }
    ],
    "market_risks": [
      {
        "risk_type": "COMPETITION",
        "description": "string", 
        "probability": "LOW|MEDIUM|HIGH",
        "impact": "LOW|MEDIUM|HIGH|CRITICAL",
        "mitigation_strategy": "string"
      }
    ],
    "financial_risks": [
      {
        "risk_type": "FUNDING_SHORTFALL",
        "description": "string",
        "probability": "LOW|MEDIUM|HIGH", 
        "impact": "LOW|MEDIUM|HIGH|CRITICAL",
        "mitigation_strategy": "string"
      }
    ],
    "operational_risks": [
      {
        "risk_type": "TALENT_ACQUISITION",
        "description": "string",
        "probability": "LOW|MEDIUM|HIGH",
        "impact": "LOW|MEDIUM|HIGH|CRITICAL", 
        "mitigation_strategy": "string"
      }
    ]
  },
  "overall_assessment": "string",
  "top_3_risks": ["string", "string", "string"],
  "recommended_actions": ["string", "string", "string"],
  "risk_tolerance_recommendation": "CONSERVATIVE|MODERATE|AGGRESSIVE"
}
```

## مخرجات قاعدة البيانات (Database Outputs)

### تحديث جدول Projects
```sql
ALTER TABLE projects ADD COLUMN initial_risk_score INTEGER;
ALTER TABLE projects ADD COLUMN risk_level VARCHAR(20);
ALTER TABLE projects ADD COLUMN risk_breakdown JSONB;
ALTER TABLE projects ADD COLUMN risk_assessment_report JSONB;
ALTER TABLE projects ADD COLUMN top_risks TEXT[];
ALTER TABLE projects ADD COLUMN mitigation_recommendations TEXT[];
ALTER TABLE projects ADD COLUMN risk_assessment_date TIMESTAMP;
```

### جدول Risk Patterns (جديد)
```sql
CREATE TABLE risk_patterns (
    id SERIAL PRIMARY KEY,
    industry VARCHAR(50),
    project_type VARCHAR(50),
    risk_category VARCHAR(50),
    common_risks JSONB,
    probability_patterns JSONB,
    impact_patterns JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### جدول Risk Assessments (جديد)
```sql
CREATE TABLE risk_assessments (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id),
    risk_score INTEGER,
    risk_level VARCHAR(20),
    risk_breakdown JSONB,
    assessment_date TIMESTAMP DEFAULT NOW(),
    agent_version VARCHAR(10) DEFAULT '13.0'
);
```

## معايير الجودة (Quality Metrics)

1. **دقة التقييم**: 85%+ مطابقة مع تقييم الخبراء البشريين
2. **سرعة الاستجابة**: أقل من 3 ثواني للمشاريع البسيطة، أقل من 10 ثواني للمشاريع المعقدة
3. **تغطية المخاطر**: يجب تحديد 5-15 خطر محتمل لكل مشروع
4. **جودة التوصيات**: 80%+ من التوصيات قابلة للتطبيق عملياً

## التكامل مع الوكلاء الآخرين (Agent Integration)

- **Agent #1**: يتم استدعاؤه كدالة `call_agent_13_risk(project_data)`
- **Agent #2**: مشاركة بيانات المخاطر مع Smart Contract في تحليل الأمان المالي
- **Agent #14**: تحديث Marketplace recommendations بناءً على مستوى المخاطر
- **Agent #7**: Business Designer receives risk data for business plan validation
