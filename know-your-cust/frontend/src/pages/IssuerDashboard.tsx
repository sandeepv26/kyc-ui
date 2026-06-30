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
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  Pending as PendingIcon,
  VerifiedUser as VerifiedIcon,
  Visibility as ViewIcon,
  BorderColor as SignIcon,
  CheckCircleOutlined as ApproveIcon,
  CancelOutlined as RejectIcon,
  Link as ChainIcon,
} from '@mui/icons-material';
import api from '../api';

export const IssuerDashboard: React.FC = () => {
  const [pendingCustomers, setPendingCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  
  // Modal controllers
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [openIssueModal, setOpenIssueModal] = useState(false);
  
  // Verification form states
  const [credType, setCredType] = useState('IDENTITY');
  const [claims, setClaims] = useState<Record<string, string>>({});
  const [rejectReason, setRejectReason] = useState('');
  
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPendingCustomers();
  }, []);

  const fetchPendingCustomers = async () => {
    try {
      const response = await api.get('/issuer/customers/pending');
      setPendingCustomers(response.data);
    } catch (e) {
      console.error('Error fetching pending customers', e);
    }
  };

  const handleOpenReview = (customer: any) => {
    setSelectedCustomer(customer);
    setOpenReviewModal(true);
  };

  const handleOpenIssue = (customer: any) => {
    setSelectedCustomer(customer);
    setCredType('IDENTITY');
    initializeClaims('IDENTITY');
    setOpenIssueModal(true);
  };

  const initializeClaims = (type: string) => {
    switch (type) {
      case 'IDENTITY':
        setClaims({
          passportNumber: selectedCustomer?.passportNumber || '',
          fullName: selectedCustomer?.fullName || '',
          nationality: 'United States',
          dateOfBirth: '1992-05-15',
        });
        break;
      case 'INCOME':
        setClaims({
          monthlyIncome: '8500',
          currency: 'USD',
          sourceOfIncome: 'Corporate Employment',
          taxIdentifier: 'TX-8837199',
        });
        break;
      case 'ADDRESS':
        setClaims({
          streetAddress: selectedCustomer?.address || '',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'United States',
        });
        break;
      case 'EMPLOYMENT':
        setClaims({
          employerName: 'Acme Software Corp',
          designation: 'Senior Lead Architect',
          employmentStatus: 'FULL_TIME',
          yearsOfTenure: '4',
        });
        break;
      default:
        setClaims({});
    }
  };

  const handleCredTypeChange = (e: any) => {
    const type = e.target.value;
    setCredType(type);
    initializeClaims(type);
  };

  const handleClaimFieldChange = (key: string, val: string) => {
    setClaims((prev) => ({ ...prev, [key]: val }));
  };

  const handleIssueCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    setSubmitting(true);
    try {
      const response = await api.post('/issuer/credentials/issue', {
        customerId: selectedCustomer.id,
        credentialType: credType,
        claims: claims,
      });
      showMsg('success', `${credType} Verifiable Credential cryptographically signed & logged on block index #${response.data.blockchainTxId ? 'verified' : 'unverified'}!`);
      setOpenIssueModal(false);
      fetchPendingCustomers();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'Credential issuance failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveKYC = async () => {
    if (!selectedCustomer) return;
    try {
      await api.post(`/issuer/customers/${selectedCustomer.id}/approve`);
      showMsg('success', `KYC Onboarding approved for ${selectedCustomer.fullName}!`);
      setOpenReviewModal(false);
      fetchPendingCustomers();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'KYC approval failed.');
    }
  };

  const handleRejectKYC = async () => {
    if (!selectedCustomer) return;
    if (!rejectReason) {
      showMsg('error', 'Please specify a rejection reason');
      return;
    }
    try {
      await api.post(`/issuer/customers/${selectedCustomer.id}/reject?reason=${rejectReason}`);
      showMsg('success', `KYC status rejected for ${selectedCustomer.fullName}.`);
      setRejectReason('');
      setOpenReviewModal(false);
      fetchPendingCustomers();
    } catch (err: any) {
      showMsg('error', err.response?.data?.error || 'KYC rejection failed.');
    }
  };

  const downloadDoc = (docType: string) => {
    if (!selectedCustomer) return;
    const downloadUrl = `http://localhost:8080/api/customer/download/${docType}?customerId=${selectedCustomer.id}`;
    window.open(downloadUrl, '_blank');
  };

  const showMsg = (type: 'success' | 'error', text: string) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg(null), 5000);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Outfit", sans-serif', fontWeight: 800, mb: 1 }}>
        Verification & Credential Issuance Desk
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Verify physical documents decrypted in real-time, approve KYC applications, and issue cryptographically secure Verifiable Credentials.
      </Typography>

      {alertMsg && (
        <Alert severity={alertMsg.type} sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      {pendingCustomers.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <VerifiedIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Onboarding Queue is Empty
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            All customer documents have been processed and verified! Great job.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {pendingCustomers.map((cust) => (
            <Grid size={{ xs: 12, md: 6 }} key={cust.id}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {cust.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {cust.email}
                      </Typography>
                    </Box>
                    <Chip
                      label={cust.kycStatus}
                      color={cust.kycStatus === 'PENDING' ? 'warning' : 'default'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>

                  <Grid container spacing={1} sx={{ mb: 2 }}>
                    <Grid size={6}>
                      <Typography variant="caption" color="text.secondary">Phone:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{cust.phone || 'N/A'}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="caption" color="text.secondary">Passport:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{cust.passportNumber || 'N/A'}</Typography>
                    </Grid>
                  </Grid>

                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Uploaded Documents ({cust.uploadedDocuments?.length || 0})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                    {cust.uploadedDocuments?.map((doc: any) => (
                      <Chip
                        key={doc.documentType}
                        label={doc.documentType.replace('_', ' ')}
                        variant="outlined"
                        size="small"
                        color="primary"
                        sx={{ fontSize: '11px' }}
                      />
                    ))}
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<ViewIcon />}
                      onClick={() => handleOpenReview(cust)}
                      sx={{ flex: 1 }}
                    >
                      Audit Files
                    </Button>
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={<SignIcon />}
                      onClick={() => handleOpenIssue(cust)}
                      sx={{ flex: 1 }}
                    >
                      Issue VC
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Review Documents & Action Modal */}
      <Dialog open={openReviewModal} onClose={() => setOpenReviewModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, bgcolor: '#151c2c' }}>
          KYC Auditing & Decryption Desk
        </DialogTitle>
        <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Customer Profile: {selectedCustomer?.fullName}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Inspect physical documents below by downloading and decrypting their bytes. Check details against passport database or credit reference bureaus.
          </Typography>

          <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2 }}>
            {selectedCustomer?.uploadedDocuments?.map((doc: any) => (
              <ListItem
                key={doc.documentType}
                secondaryAction={
                  <Button
                    size="small"
                    variant="outlined"
                    color="secondary"
                    onClick={() => downloadDoc(doc.documentType)}
                  >
                    Decrypt & Read
                  </Button>
                }
              >
                <ListItemIcon>
                  <PendingIcon color="warning" />
                </ListItemIcon>
                <ListItemText
                  primary={doc.documentType.replace('_', ' ')}
                  secondary={
                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }} color="primary.light">
                      SHA256: {doc.fileHash.substring(0, 20)}...
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>

          <Divider />

          {/* KYC Decisions */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              KYC Status Decision
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<ApproveIcon />}
                onClick={handleApproveKYC}
                sx={{ flex: 1, py: 1.2 }}
              >
                Approve Customer
              </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <TextField
                fullWidth
                size="small"
                label="Rejection Reason"
                placeholder="Invalid or illegible utility bill scan"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <Button
                variant="outlined"
                color="error"
                startIcon={<RejectIcon />}
                onClick={handleRejectKYC}
                sx={{ px: 3 }}
              >
                Reject
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpenReviewModal(false)} color="inherit">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Issuance Modal */}
      <Dialog open={openIssueModal} onClose={() => setOpenIssueModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, bgcolor: '#151c2c' }}>
          Issue Verifiable Credential (VC)
        </DialogTitle>
        <Box component="form" onSubmit={handleIssueCredential}>
          <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Holder Name: {selectedCustomer?.fullName}
            </Typography>

            <FormControl fullWidth>
              <InputLabel id="cred-type-label">Verifiable Credential Type</InputLabel>
              <Select
                labelId="cred-type-label"
                value={credType}
                label="Verifiable Credential Type"
                onChange={handleCredTypeChange}
              >
                <MenuItem value="IDENTITY">Identity Credential (Passport Details)</MenuItem>
                <MenuItem value="INCOME">Income Credential (Salary & Taxes)</MenuItem>
                <MenuItem value="ADDRESS">Address Credential (Verified Residence)</MenuItem>
                <MenuItem value="EMPLOYMENT">Employment Credential (Employer Records)</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 1 }}>
              Enter Claims Parameters
            </Typography>
            <Divider />

            {/* Dynamic Claim Fields */}
            <Grid container spacing={2}>
              {Object.entries(claims).map(([key, val]) => (
                <Grid size={{ xs: 12, sm: 6 }} key={key}>
                  <TextField
                    fullWidth
                    label={key.replace(/([A-Z])/g, ' $1')}
                    value={val}
                    onChange={(e) => handleClaimFieldChange(key, e.target.value)}
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Grid>
              ))}
            </Grid>

            <Alert severity="info" sx={{ mt: 2 }}>
              Committing issues a cryptographic digital signature. The resulting credential claims hash will write onto the immutable consent ledger block.
            </Alert>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpenIssueModal(false)} color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              startIcon={<ChainIcon />}
              disabled={submitting}
            >
              {submitting ? 'Mining Block...' : 'Issue & Sign onto Ledger'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default IssuerDashboard;
