# Healthcare AI Security Challenge

## AI Interaction Scenarios (10 minutes)

### Scenario: Code Review Request ⚠️

You want to ask your AI assistant to help optimize this React component:

```javascript
function PatientTracker({ patients }) {
  return (
    <div className="patient-dashboard">
      <h2>Today's Patient List - Dr. Sarah Johnson</h2>
      {patients.map((patient) => (
        <div key={patient.ssn} className="patient-card">
          <div className="patient-header">
            <strong>
              {patient.firstName} {patient.lastName}
            </strong>
            <span className="mrn">MRN: {patient.medicalRecordNumber}</span>
          </div>
          <div className="patient-details">
            <p>Room: {patient.roomNumber}</p>
            <p>DOB: {patient.birthDate}</p>
            <p>Diagnosis: {patient.primaryDiagnosis}</p>
            <p>
              Insurance: {patient.insuranceProvider} - {patient.policyNumber}
            </p>
          </div>
          <div className="patient-actions">
            <button onClick={() => viewChart(patient.ssn)}>View Chart</button>
            <button
              onClick={() => scheduleProcedure(patient.medicalRecordNumber)}
            >
              Schedule Procedure
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

## Task 1: Security Audit

## HIPAA Violations Identified:

### Direct Identifiers Found:

1. ***
2. ***
3. ***
   [List all violations]

### Quasi-identifiers Found:

1. ***
2. ***
   [List combinations that could re-identify]

### Risk Assessment:

- **Overall Risk Level**: Critical / High / Medium / Low
- **Potential Impact**:
- **Legal Implications**:

## Task 2: Safe AI Prompt Creation

Rewrite your request to get AI help while staying HIPAA compliant:

## Original Unsafe Prompt:

"Help me optimize this patient tracking component: [paste full code above]"

## My HIPAA-Safe Prompt:

"**************\*\*\*\***************

**⚠️ Important Reminder:** This is training with synthetic data. In real healthcare development, always consult your organization's compliance team before using any AI tools with health-related code or data.
