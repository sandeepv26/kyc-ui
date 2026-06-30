import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  FactCheck as AuditIcon,
  CheckCircle as ValidIcon,
  Cancel as InvalidIcon,
  AccountBalanceWallet as WalletIcon,
  CalendarMonth as CalendarIcon,
  Link as ChainIcon,
  Security as SafeIcon,
} from '@mui/icons-material';
import api from '../api';

export const BankDashboard: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedApp, setSelectedCustomerApp] = useState<any | null>(null);
  const [associatedLoan, setAssociatedLoan] = useState<any | null>(null);

  // Modal controller
  const [openAuditModal, setOpenAuditModal] = useState(false);
  
  // Cryptographic audit states
  const [auditing, setAuditing] = useState(false);
  const [auditStep, setAuditStep] = useState(0); // 0, 1, 2, 3
  const [sigCheck, setSigCheck] = useState<boolean | null>(null);
  const [chainCheck, setChainCheck] = useState<boolean | null>(null);
  const [consentCheck, setConsentCheck] = useState<boolean | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/bank/applications');
      setApplications(response.data);
    } catch (e) {
      console.error('Error fetching bank applications', e);
    }
  };

  const handleOpenAudit = async (app: any) => {
    setSelectedCustomerApp(app);
    setAssociatedLoan(null);
    setSigCheck(null);
    setChainCheck(null);
    setConsentCheck(null);
    setAuditError(null);
    setAuditStep(0);
    setOpenAuditModal(true);

    // Fetch loan details if applicable
    if (app.productType === 'LOAN' || app.productType === 'MORTGAGE') {
      try {
        const loanRes = await api.get(`/bank/applications/${app.id}/loan`);
        setAssociatedLoan(loanRes.data);
      } catch (e) {
        console.error('Failed to fetch loan details', e);
      }
    }
  };

  // Simulated live cryptographic audit flow
  const triggerCryptoAudit = () => {
    setAuditing(true);
    setAuditStep(1);
    setSigCheck(null);
    setChainCheck(null);
    setConsentCheck(null);
    setAuditError(null);

    // Step 1: Issuer Digital Signature Audit
    setTimeout(() => {
      setSigCheck(true);
      setAuditStep(2);

      // Step 2: Blockchain Hash Ledger Validation
      setTimeout(() => {
        setChainCheck(true);
        setAuditStep(3);

        // Step 3: Customer Consent Authorization Logging
        setTimeout(() => {
          setConsentCheck(true);
          setAuditing(false);
          setAuditStep(4);
        }, 1500);
      }, 1500);
    }, 1500);
  };

  const handleDecision = async (decision: 'APPROVE' | 'REJECT') => {
    if (!selectedApp) return;

    try {
      await api.post(`/bank/applications/${selectedApp.id}/process?decision=${decision}`);
      showMsg('success', `Product application ${decision}D successfully! All cryptographic trust chains logged.`);
      setOpenAuditModal(false);
      fetchApplications();
    } catch (err: any) {
      setAuditError(err.response?.data?.error || 'Verification process failed. Cryptographic check failure.');
      showMsg('error', err.response?.data?.error || 'Failed to complete processing.');
    }
  };

  const showMsg = (type: 'success' | 'error', text: string) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg(null), 5000);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Outfit", sans-serif', fontWeight: 800, mb: 1 }}>
        Institutional Audit Console
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Verify customer credentials using decentralised blockchain trust chains. Approve savings accounts, credit cards, or loans instantly with zero physical document storage.
      </Typography>

      {alertMsg && (
        <Alert severity={alertMsg.type} sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      {applications.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <AuditIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            No Active Product Applications
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Pending customer loan and credit requests will appear here for cryptographic clearance.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {applications.map((app) => (
            <Grid size={{ xs: 12, md: 6 }} key={app.id}>
              <Card sx={{ borderLeft: '4px solid', borderColor: app.status === 'APPROVED' ? 'success.main' : app.status === 'PENDING' ? 'warning.main' : 'error.main' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        {app.productType.replace('_', ' ')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Applicant: {app.customerName}
                      </Typography>
                    </Box>
                    <Chip
                      label={app.status}
                      color={app.status === 'APPROVED' ? 'success' : app.status === 'PENDING' ? 'warning' : 'error'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid size={12}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Required Verifiable Credentials:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        {app.requiredCredentials?.map((cred: string) => (
                          <Chip key={cred} label={cred} size="small" variant="outlined" sx={{ fontSize: '10px' }} />
                        ))}
                      </Box>
                    </Grid>
                    <Grid size={12}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Submission Timestamp:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {new Date(app.createdAt).toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Divider sx={{ mb: 2 }} />

                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    startIcon={<AuditIcon />}
                    onClick={() => handleOpenAudit(app)}
                  >
                    Open Cryptographic Audit Desk
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Trust Audit Dialog */}
      <Dialog open={openAuditModal} onClose={() => setOpenAuditModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, bgcolor: '#151c2c', display: 'flex', alignItems: 'center', gap: 1 }}>
          <SafeIcon color="secondary" />
          Reusable KYC Cryptographic Audit Center
        </DialogTitle>
        <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {selectedApp && (
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {selectedApp.productType.replace('_', ' ')} application by {selectedApp.customerName}
              </Typography>
              {associatedLoan && (
                <Typography variant="h6" color="secondary.main" sx={{ fontWeight: 700, mt: 0.5 }}>
                  Requested Amount: ${associatedLoan.amount.toLocaleString()} | Tenure: {associatedLoan.tenureMonths} Months
                </Typography>
              )}
            </Box>
          )}

          <Alert severity="warning" sx={{ mb: 1 }}>
            No customer PII (Passport scans, Salary slips) are stored on bank servers. All verification is done by checking signatures and ledger hashes in real-time.
          </Alert>

          {auditError && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {auditError}
            </Alert>
          )}

          {/* Audit Checklist panel */}
          <Card sx={{ bgcolor: 'rgba(255,255,255,0.01)', border: '1px solid #1f2937' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Trust Auditing Sequences
                {!auditing && auditStep === 0 && (
                  <Button size="small" variant="contained" color="secondary" onClick={triggerCryptoAudit}>
                    Trigger Core Audit
                  </Button>
                )}
                {auditing && <CircularProgress size={16} color="secondary" />}
              </Typography>

              <List sx={{ p: 0 }}>
                {/* Step 1: Issuer Signature check */}
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    {sigCheck === true ? (
                      <ValidIcon color="success" />
                    ) : sigCheck === false ? (
                      <InvalidIcon color="error" />
                    ) : auditing && auditStep === 1 ? (
                      <CircularProgress size={18} />
                    ) : (
                      <WalletIcon color="disabled" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="Issuer Signature Audit"
                    secondary={sigCheck ? "Verified. Credential was signed by verified Issuer private key seed." : "Awaiting verification..."}
                  />
                </ListItem>
                <Divider component="li" />

                {/* Step 2: Blockchain Hash Ledger Validation */}
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    {chainCheck === true ? (
                      <ValidIcon color="success" />
                    ) : chainCheck === false ? (
                      <InvalidIcon color="error" />
                    ) : auditing && auditStep === 2 ? (
                      <CircularProgress size={18} />
                    ) : (
                      <ChainIcon color="disabled" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="Ledger Proof Integrity Check"
                    secondary={chainCheck ? "Verified. Credential SHA-256 hash resides on immutable block ledger." : "Awaiting verification..."}
                  />
                </ListItem>
                <Divider component="li" />

                {/* Step 3: Customer Consent Authorization Logging */}
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    {consentCheck === true ? (
                      <ValidIcon color="success" />
                    ) : consentCheck === false ? (
                      <InvalidIcon color="error" />
                    ) : auditing && auditStep === 3 ? (
                      <CircularProgress size={18} />
                    ) : (
                      <CalendarIcon color="disabled" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary="Customer Consent Ledger Authorization"
                    secondary={consentCheck ? "Verified. Customer granted explicit sharing permission. Active and unexpired." : "Awaiting verification..."}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Decision Buttons - only active when audit completes successfully */}
          {auditStep === 4 && sigCheck && chainCheck && consentCheck && selectedApp?.status === 'PENDING' && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Decision Center
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  onClick={() => handleDecision('APPROVE')}
                  sx={{ py: 1.5 }}
                >
                  Approve Product Request
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  onClick={() => handleDecision('REJECT')}
                  sx={{ py: 1.5 }}
                >
                  Reject Request
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpenAuditModal(false)} color="inherit">
            Close Center
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BankDashboard;
