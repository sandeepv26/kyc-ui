import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Avatar,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  VerifiedUser as VerifiedIcon,
  Cancel as ErrorIcon,
  Pending as PendingIcon,
  AccountCircle as ProfileIcon,
  ArrowForward as ArrowIcon,
  CheckCircle as SuccessIcon,
  Link as ChainIcon,
  DeleteForever as RevokeIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any[]>([]);
  const [consents, setConsents] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);

  // Dialog state
  const [openProductModal, setOpenProductModal] = useState(false);
  const [productType, setProductType] = useState('LOAN');
  const [loanAmount, setLoanAmount] = useState('50000');
  const [tenureMonths, setTenureMonths] = useState('24');

  // File Upload states
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('PASSPORT');
  const [uploading, setUploading] = useState(false);

  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const profileRes = await api.get('/customer/profile');
      setProfile(profileRes.data);

      const walletRes = await api.get('/customer/wallet');
      setWallet(walletRes.data);

      const consentsRes = await api.get('/customer/consents');
      setConsents(consentsRes.data);

      const appsRes = await api.get('/bank/my-applications');
      setApplications(appsRes.data);

      const loansRes = await api.get('/bank/my-loans');
      setLoans(loansRes.data);
    } catch (e) {
      console.error('Error fetching customer dashboard data', e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      showMsg('error', 'Please select a document file to upload');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('documentType', docType);

    try {
      await api.post('/customer/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      showMsg('success', `${docType} document uploaded, encrypted, and registered successfully!`);
      setUploadFile(null);
      fetchDashboardData();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'Document upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleProductApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/bank/apply', {
        productType,
        loanAmount: parseFloat(loanAmount),
        tenureMonths: parseInt(tenureMonths),
      });
      showMsg('success', `Application for ${productType} created! A consent request has been generated.`);
      setOpenProductModal(false);
      fetchDashboardData();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'Failed to submit application. Ensure KYC status is VERIFIED.');
    }
  };

  const handleConsentAction = async (consentId: string, action: 'APPROVE' | 'REJECT' | 'REVOKE') => {
    try {
      await api.post(`/customer/consents/${consentId}/action?action=${action}`);
      showMsg('success', `Consent successfully ${action}D! On-chain receipt logged.`);
      fetchDashboardData();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'Consent modification failed.');
    }
  };

  const downloadDoc = (docTypeStr: string) => {
    if (!profile) return;
    const downloadUrl = `http://localhost:8080/api/customer/download/${docTypeStr}?customerId=${profile.id}`;
    window.open(downloadUrl, '_blank');
  };

  const showMsg = (type: 'success' | 'error', text: string) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg(null), 5000);
  };

  const getKycStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'REJECTED':
        return 'error';
      default:
        return 'default';
    }
  };

  const getKycStatusIcon = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return <VerifiedIcon color="success" />;
      case 'PENDING':
        return <PendingIcon color="warning" />;
      case 'REJECTED':
        return <ErrorIcon color="error" />;
      default:
        return <ProfileIcon />;
    }
  };

  // Helper to compute progress bar index
  const getProfileProgress = () => {
    if (!profile) return 0;
    let docsCount = profile.uploadedDocuments?.length || 0;
    let base = 20; // registration
    if (profile.kycStatus === 'VERIFIED') return 100;
    return Math.min(base + docsCount * 20, 90);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {alertMsg && (
        <Alert severity={alertMsg.type} sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      <Grid container spacing={4}>
        {/* Profile Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar
                  sx={{
                    bgcolor: 'secondary.main',
                    width: 56,
                    height: 56,
                    mr: 2,
                    boxShadow: '0 0 15px rgba(20, 184, 166, 0.4)',
                  }}
                >
                  <ProfileIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>
                    {profile?.fullName || user?.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profile?.email}
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  KYC Verification State
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {profile && getKycStatusIcon(profile.kycStatus)}
                  <Chip
                    label={profile?.kycStatus || 'NOT_STARTED'}
                    color={profile ? getKycStatusColor(profile.kycStatus) : 'default'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Profile Onboarding
                  </Typography>
                  <Typography variant="body2" color="secondary.main" sx={{ fontWeight: 700 }}>
                    {getProfileProgress()}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={getProfileProgress()}
                  color="secondary"
                  sx={{ height: 6, borderRadius: 3 }}
                />
              </Box>

              {profile && (
                <List sx={{ p: 0 }}>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText primary="Phone" secondary={profile.phone || 'Not Specified'} />
                  </ListItem>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText primary="Passport" secondary={profile.passportNumber || 'Not Specified'} />
                  </ListItem>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText primary="Address" secondary={profile.address || 'Not Specified'} />
                  </ListItem>
                </List>
              )}

              {profile?.kycStatus === 'VERIFIED' && (
                <Button
                  fullWidth
                  variant="contained"
                  color="secondary"
                  startIcon={<ArrowIcon />}
                  sx={{ mt: 2 }}
                  onClick={() => setOpenProductModal(true)}
                >
                  Apply for Products
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Upload Center */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                1. Secure Document Vault
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Upload required files to complete KYC once. Files are AES-encrypted locally and hashed onto the ledger.
              </Typography>

              <Box component="form" onSubmit={handleUploadSubmit} sx={{ mb: 4 }}>
                <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth>
                      <InputLabel id="doc-type-label">Document Type</InputLabel>
                      <Select
                        labelId="doc-type-label"
                        value={docType}
                        label="Document Type"
                        onChange={(e) => setDocType(e.target.value)}
                      >
                        <MenuItem value="PASSPORT">Passport (Identity Proof)</MenuItem>
                        <MenuItem value="ADDRESS_PROOF">Utility Bill (Address Proof)</MenuItem>
                        <MenuItem value="INCOME_PROOF">Salary Slip (Income Proof)</MenuItem>
                        <MenuItem value="EMPLOYMENT_PROOF">Employer Letter (Employment Proof)</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      fullWidth
                      startIcon={<UploadIcon />}
                      sx={{ py: 1.5, borderStyle: 'dashed' }}
                    >
                      {uploadFile ? uploadFile.name : 'Select PDF or Image'}
                      <input type="file" hidden onChange={handleFileChange} />
                    </Button>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      disabled={uploading || !uploadFile}
                      sx={{ py: 1.5 }}
                    >
                      {uploading ? 'Encrypting...' : 'Upload & Secure'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                Vaulted Documents
              </Typography>
              <Divider sx={{ mb: 1.5 }} />

              {profile?.uploadedDocuments?.length === 0 ? (
                <Alert severity="info">No documents uploaded yet. Secure your identity to proceed.</Alert>
              ) : (
                <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2 }}>
                  {profile?.uploadedDocuments.map((doc: any, idx: number) => (
                    <React.Fragment key={doc.documentType}>
                      <ListItem
                        secondaryAction={
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Download Decrypted Original">
                              <IconButton edge="end" onClick={() => downloadDoc(doc.documentType)} sx={{ color: 'secondary.main' }}>
                                <DownloadIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        }
                      >
                        <ListItemIcon>
                          <SuccessIcon color="success" />
                        </ListItemIcon>
                        <ListItemText
                          primary={doc.documentType.replace('_', ' ')}
                          secondary={
                            <>
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                Encrypted Path: {doc.encryptedPath}
                              </Typography>
                              <Typography variant="caption" color="primary.light" sx={{ fontFamily: 'monospace', display: 'block' }}>
                                File SHA256: {doc.fileHash}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Uploaded At: {new Date(doc.uploadedAt).toLocaleString()}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      {idx < profile.uploadedDocuments.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Credentials Digital Wallet */}
        <Grid size={12}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                2. Verifiable Credentials Digital Wallet (Holder Space)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                These are cryptographically signed identity passports pushed to your local wallet by trusted issuers. They contain verifiable credentials with no centralized PII leaks.
              </Typography>

              {wallet.length === 0 ? (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 6,
                    bgcolor: 'rgba(255,255,255,0.01)',
                    borderRadius: 3,
                    border: '1px dashed #1f2937',
                  }}
                >
                  <VerifiedIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Your Digital Wallet is Empty
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Once issuers verify your vaulted documents, your credentials will appear here.
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {wallet.map((cred) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={cred.id}>
                      <Card
                        sx={{
                          position: 'relative',
                          overflow: 'hidden',
                          background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
                          border: '1px solid rgba(99, 102, 241, 0.3)',
                          boxShadow: '0 8px 32px 0 rgba(99, 102, 241, 0.1)',
                          transition: 'transform 0.2s',
                          '&:hover': {
                            transform: 'translateY(-3px)',
                            borderColor: 'secondary.main',
                          },
                        }}
                      >
                        <CardContent sx={{ p: 3 }}>
                          {/* Glowing Chip */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Chip
                              label={cred.credentialType}
                              size="small"
                              sx={{
                                fontWeight: 800,
                                background: 'linear-gradient(90deg, #6366f1 0%, #14b8a6 100%)',
                                color: '#fff',
                              }}
                            />
                            <VerifiedIcon sx={{ color: 'secondary.main' }} />
                          </Box>

                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}>
                            Claims Information
                          </Typography>

                          {/* Render claims map */}
                          <Box sx={{ mb: 2.5, minHeight: 90 }}>
                            {Object.entries(cred.claims).map(([key, val]: any) => (
                              <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                  {key.replace(/([A-Z])/g, ' $1')}
                                </Typography>
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                  {val}
                                </Typography>
                              </Box>
                            ))}
                          </Box>

                          <Divider sx={{ borderColor: 'rgba(99,102,241,0.2)', mb: 2 }} />

                          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                            Issuer: {cred.issuerName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Issued: {new Date(cred.issuanceDate).toLocaleDateString()}
                          </Typography>

                          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <ChainIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                            <Typography variant="caption" color="secondary.main" sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                              Tx: {cred.blockchainTxId.substring(0, 15)}...
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Consents Ledger Controller */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                3. Consent Ledger Manager
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Grant, decline, or instantly revoke credential sharing permissions on-chain.
              </Typography>

              {consents.length === 0 ? (
                <Alert severity="info">No consent records generated yet. Apply for a bank product to trigger requests.</Alert>
              ) : (
                <List sx={{ p: 0 }}>
                  {consents.map((con, idx) => (
                    <Box key={con.id}>
                      <Box sx={{ py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ mr: 2 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {con.requestorName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            Purpose: {con.purpose}
                          </Typography>
                          <Typography variant="caption" color="primary.light" sx={{ display: 'block' }}>
                            Credentials Requested: [{con.requestedCredentials.join(', ')}]
                          </Typography>
                          {con.expirationDate && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Expires: {new Date(con.expirationDate).toLocaleString()}
                            </Typography>
                          )}
                          {con.blockchainTxId && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                              <ChainIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                              <Typography variant="caption" color="secondary.main" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                                Ledger Tx: {con.blockchainTxId}
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                          <Chip
                            label={con.status}
                            size="small"
                            color={
                              con.status === 'APPROVED'
                                ? 'success'
                                : con.status === 'PENDING'
                                ? 'warning'
                                : 'error'
                            }
                            sx={{ fontWeight: 700, mb: 1 }}
                          />

                          {con.status === 'PENDING' && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                onClick={() => handleConsentAction(con.id, 'APPROVE')}
                              >
                                Grant
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() => handleConsentAction(con.id, 'REJECT')}
                              >
                                Deny
                              </Button>
                            </Box>
                          )}

                          {con.status === 'APPROVED' && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<RevokeIcon />}
                              onClick={() => handleConsentAction(con.id, 'REVOKE')}
                            >
                              Revoke Access
                            </Button>
                          )}
                        </Box>
                      </Box>
                      {idx < consents.length - 1 && <Divider />}
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Product Application status list */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                4. Application Tracking Space
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Check the progress of bank product requests. Cryptographic signature and on-chain verification receipts will clear once the officer audits them.
              </Typography>

              {applications.length === 0 ? (
                <Alert severity="info">No active applications. Unlock products by granting consents above.</Alert>
              ) : (
                <List>
                  {applications.map((app, idx) => {
                    const loan = loans.find((l) => l.applicationId === app.id);
                    return (
                      <Box key={app.id}>
                        <Box sx={{ py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                              {app.productType.replace('_', ' ')}
                            </Typography>
                            {loan && (
                              <Typography variant="body2" color="secondary.main" sx={{ fontWeight: 700 }}>
                                Amount: ${loan.amount.toLocaleString()} | Tenure: {loan.tenureMonths} Mo
                              </Typography>
                            )}
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Requested Creds: [{app.requiredCredentials.join(', ')}]
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Applied: {new Date(app.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>

                          <Chip
                            label={app.status}
                            color={
                              app.status === 'APPROVED'
                                ? 'success'
                                : app.status === 'PENDING'
                                ? 'warning'
                                : 'error'
                            }
                            sx={{ fontWeight: 700 }}
                          />
                        </Box>
                        {idx < applications.length - 1 && <Divider />}
                      </Box>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Product Application Modal */}
      <Dialog open={openProductModal} onClose={() => setOpenProductModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, bgcolor: '#151c2c' }}>Apply for Banking Product</DialogTitle>
        <Box component="form" onSubmit={handleProductApply}>
          <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <FormControl fullWidth>
              <InputLabel id="product-select-label">Banking Product</InputLabel>
              <Select
                labelId="product-select-label"
                value={productType}
                label="Banking Product"
                onChange={(e) => setProductType(e.target.value)}
              >
                <MenuItem value="SAVINGS_ACCOUNT">Savings Account (Reqs: IDENTITY)</MenuItem>
                <MenuItem value="CREDIT_CARD">Premium Credit Card (Reqs: IDENTITY, INCOME)</MenuItem>
                <MenuItem value="LOAN">Personal Express Loan (Reqs: IDENTITY, INCOME, ADDRESS)</MenuItem>
                <MenuItem value="MORTGAGE">Home Loan Mortgage (Reqs: IDENTITY, INCOME, ADDRESS, EMPLOYMENT)</MenuItem>
              </Select>
            </FormControl>

            {(productType === 'LOAN' || productType === 'MORTGAGE') && (
              <>
                <TextField
                  fullWidth
                  label="Loan Capital Amount ($)"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Repayment Tenure (Months)"
                  type="number"
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                />
              </>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpenProductModal(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="secondary">
              Submit Application
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default CustomerDashboard;
