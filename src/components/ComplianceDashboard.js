import React, { useState, useEffect } from 'react';
import ComplianceAPI from '../services/complianceAPI';

const ComplianceDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [newReportType, setNewReportType] = useState('AML');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = () => {
    const dashboardData = ComplianceAPI.getComplianceDashboard();
    setDashboard(dashboardData);
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const report = await ComplianceAPI.generateAuditReport(newReportType, '30d');
      setSelectedReport(report);
      loadDashboard(); // Refresh dashboard
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return '#ff0000';
      case 'HIGH': return '#ff6600';
      case 'MEDIUM': return '#ffaa00';
      case 'LOW': return '#00ff00';
      default: return '#666';
    }
  };

  const getComplianceColor = (score) => {
    if (score >= 90) return '#00ff00';
    if (score >= 80) return '#ffaa00';
    if (score >= 70) return '#ff6600';
    return '#ff0000';
  };

  if (!dashboard) {
    return <div>Loading compliance dashboard...</div>;
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        Compliance Dashboard
      </h2>

      {/* Overview Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem', 
        marginBottom: '2rem' 
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: getComplianceColor(dashboard.overview.overallComplianceScore)
          }}>
            {dashboard.overview.overallComplianceScore}%
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>Overall Compliance Score</div>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#00d4ff' }}>
            {dashboard.overview.totalAudits}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Audits</div>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff6600' }}>
            {dashboard.overview.activeViolations}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>Active Violations</div>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff0000' }}>
            {dashboard.overview.criticalIssues}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>Critical Issues</div>
        </div>
      </div>

      {/* Generate New Report */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Generate Audit Report</h3>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select
            value={newReportType}
            onChange={(e) => setNewReportType(e.target.value)}
            style={{
              padding: '0.5rem',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '1rem'
            }}
          >
            <option value="AML">Anti-Money Laundering (AML)</option>
            <option value="KYC">Know Your Customer (KYC)</option>
            <option value="PCI">Payment Card Industry (PCI)</option>
            <option value="GDPR">General Data Protection Regulation (GDPR)</option>
          </select>
          <button
            onClick={handleGenerateReport}
            disabled={isGeneratingReport}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#00d4ff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isGeneratingReport ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              opacity: isGeneratingReport ? 0.7 : 1
            }}
          >
            {isGeneratingReport ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {/* Recent Reports */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Recent Audit Reports</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Report ID</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Type</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Generated</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Compliance Score</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Level</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentReports.map((report, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{report.id}</td>
                  <td style={{ padding: '0.75rem' }}>{report.type}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {new Date(report.generatedAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getComplianceColor(report.complianceScore),
                      fontWeight: 'bold'
                    }}>
                      {report.complianceScore.toFixed(1)}%
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getSeverityColor(report.riskAssessment),
                      fontWeight: 'bold'
                    }}>
                      {report.riskAssessment}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => setSelectedReport(report)}
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#00d4ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Violations */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Active Violations</h3>
        {dashboard.activeViolations.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Rule</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Severity</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Detected</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Deadline</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.activeViolations.map((violation, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem' }}>{violation.ruleName}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ 
                        color: getSeverityColor(violation.severity),
                        fontWeight: 'bold'
                      }}>
                        {violation.severity}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {new Date(violation.detectedAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {new Date(violation.deadline).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ 
                        color: violation.status === 'OPEN' ? '#ff6600' : '#00ff00',
                        fontWeight: 'bold'
                      }}>
                        {violation.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#00ff00' }}>
            <strong>No active violations</strong>
          </div>
        )}
      </div>

      {/* Upcoming Audits */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Upcoming Audits</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Framework</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Last Audit</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Next Audit</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.upcomingAudits.map((audit, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{audit.name}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {new Date(audit.lastAudit).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {new Date(audit.nextAudit).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: audit.status === 'OVERDUE' ? '#ff0000' : '#00d4ff',
                      fontWeight: 'bold'
                    }}>
                      {audit.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Details Modal */}
      {selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '800px',
            maxHeight: '80vh',
            overflow: 'auto',
            position: 'relative'
          }}>
            <button
              onClick={() => setSelectedReport(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              ×
            </button>
            
            <h3 style={{ marginTop: 0, color: '#333' }}>
              Audit Report: {selectedReport.type}
            </h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <strong>Report ID:</strong> {selectedReport.id}<br/>
              <strong>Generated:</strong> {new Date(selectedReport.generatedAt).toLocaleString()}<br/>
              <strong>Compliance Score:</strong> 
              <span style={{ 
                color: getComplianceColor(selectedReport.complianceScore),
                fontWeight: 'bold',
                marginLeft: '0.5rem'
              }}>
                {selectedReport.complianceScore.toFixed(1)}%
              </span><br/>
              <strong>Risk Level:</strong> 
              <span style={{ 
                color: getSeverityColor(selectedReport.riskAssessment),
                fontWeight: 'bold',
                marginLeft: '0.5rem'
              }}>
                {selectedReport.riskAssessment}
              </span>
            </div>

            <h4>Summary</h4>
            <div style={{ 
              backgroundColor: '#f8f9fa', 
              padding: '1rem', 
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              <div><strong>Total Findings:</strong> {selectedReport.summary.totalFindings}</div>
              <div><strong>Total Violations:</strong> {selectedReport.summary.totalViolations}</div>
              <div><strong>Compliance Rate:</strong> {selectedReport.summary.complianceRate.toFixed(1)}%</div>
            </div>

            {selectedReport.findings.length > 0 && (
              <div>
                <h4>Findings</h4>
                {selectedReport.findings.map((finding, index) => (
                  <div key={index} style={{ 
                    marginBottom: '1rem', 
                    padding: '1rem', 
                    backgroundColor: '#f8f9fa', 
                    borderRadius: '4px',
                    borderLeft: `4px solid ${getSeverityColor(finding.severity)}`
                  }}>
                    <div><strong>{finding.category}:</strong> {finding.description}</div>
                    <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
                      Affected Accounts: {finding.affectedAccounts} | 
                      Recommendation: {finding.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedReport.violations.length > 0 && (
              <div>
                <h4>Violations</h4>
                {selectedReport.violations.map((violation, index) => (
                  <div key={index} style={{ 
                    marginBottom: '1rem', 
                    padding: '1rem', 
                    backgroundColor: '#fff5f5', 
                    borderRadius: '4px',
                    borderLeft: `4px solid ${getSeverityColor(violation.severity)}`
                  }}>
                    <div><strong>{violation.ruleName}:</strong> {violation.description}</div>
                    <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
                      Detected: {new Date(violation.detectedAt).toLocaleString()} | 
                      Deadline: {new Date(violation.deadline).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceDashboard;
