import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  TextField,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  Alert,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Link as ChainIcon,
  Search as SearchIcon,
  ArrowDownward as ArrowDownIcon,
  Security as SafeIcon,
  FactCheck as VerifyIcon,
} from '@mui/icons-material';
import api from '../api';

export const BlockchainAudit: React.FC = () => {
  const [blocks, setBlocks] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // Search state
  const [searchId, setSearchId] = useState('');
  const [searchHash, setSearchHash] = useState('');
  const [searchType, setSearchType] = useState('CREDENTIAL');
  const [searchResult, setSearchResult] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchLedgerData();
  }, []);

  const fetchLedgerData = async () => {
    try {
      const ledgerRes = await api.get('/blockchain/ledger');
      setBlocks(ledgerRes.data);

      const txsRes = await api.get('/blockchain/transactions');
      setTransactions(txsRes.data);
    } catch (e) {
      console.error('Error fetching ledger details', e);
    }
  };

  const handleVerifySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId || !searchHash) {
      setSearchResult({ error: 'Both Record ID and SHA-256 Hash are required to audit' });
      return;
    }

    setSearching(true);
    setSearchResult(null);
    try {
      const res = await api.get(`/blockchain/verify?type=${searchType}&id=${searchId}&hash=${searchHash}`);
      setSearchResult(res.data);
    } catch (err: any) {
      setSearchResult({ error: err.response?.data?.error || 'Verification query failed.' });
    } finally {
      setSearching(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontFamily: '"Outfit", sans-serif', fontWeight: 800, mb: 1 }}>
        Immutable Consent Ledger Audit Desk
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Inspect the cryptographic integrity of the platform. Blocks are mined using SHA-256 Proof of Work. No personal document data or customer PII ever touches this ledger.
      </Typography>

      <Grid container spacing={4}>
        {/* Real-time Block Chain Visualizer */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ChainIcon color="secondary" />
                Live Blockchain Block Explorer ({blocks.length} Blocks)
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Box sx={{ maxHeight: 600, overflowY: 'auto', pr: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {blocks.map((block, index) => (
                  <React.Fragment key={block.index}>
                    <Card
                      sx={{
                        width: '100%',
                        maxWidth: 480,
                        background: block.index === 0 
                          ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' 
                          : 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
                        border: block.index === 0
                          ? '2px solid rgba(20, 184, 166, 0.4)'
                          : '1px solid #1f2937',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                        borderRadius: 3,
                        p: 1.5,
                      }}
                    >
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Chip
                            label={block.index === 0 ? "GENESIS BLOCK" : `BLOCK #${block.index}`}
                            size="small"
                            color={block.index === 0 ? "secondary" : "primary"}
                            sx={{ fontWeight: 800 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            Nonce: {block.nonce}
                          </Typography>
                        </Box>

                        <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'rgba(0,0,0,0.2)', p: 1, borderRadius: 1.5, mb: 1.5, fontSize: '11px', border: '1px solid rgba(255,255,255,0.02)' }}>
                          {block.data}
                        </Typography>

                        <Grid container spacing={1} sx={{ fontSize: '11px', fontFamily: 'monospace' }}>
                          <Grid size={12}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Hash:
                            </Typography>
                            <Typography variant="caption" color="secondary.light" sx={{ wordBreak: 'break-all', fontWeight: 600 }}>
                              {block.hash}
                            </Typography>
                          </Grid>
                          <Grid size={12}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Previous Hash:
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                              {block.previousHash}
                            </Typography>
                          </Grid>
                        </Grid>
                        
                        <Typography variant="caption" sx={{ mt: 1, textAlign: 'right', fontSize: '9px', display: 'block' }} color="text.secondary">
                          Mined on: {new Date(block.timestamp).toLocaleString()}
                        </Typography>
                      </CardContent>
                    </Card>

                    {index < blocks.length - 1 && (
                      <IconButton disabled sx={{ my: 1, color: 'secondary.main' }}>
                        <ArrowDownIcon />
                      </IconButton>
                    )}
                  </React.Fragment>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Audit Search Center */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Grid container spacing={4}>
            <Grid size={12}>
              <Card>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SafeIcon color="secondary" />
                    Cryptographic Ledger Auditor
                  </Typography>
                  <Divider sx={{ mb: 3 }} />

                  <Box component="form" onSubmit={handleVerifySearch} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel id="search-type-label">Audit Record Type</InputLabel>
                      <Select
                        labelId="search-type-label"
                        value={searchType}
                        label="Audit Record Type"
                        onChange={(e: any) => setSearchType(e.target.value)}
                      >
                        <MenuItem value="CREDENTIAL">Credential Claims (VC Hash)</MenuItem>
                        <MenuItem value="CONSENT">Customer Consent Record</MenuItem>
                      </Select>
                    </FormControl>

                    <TextField
                      fullWidth
                      label={`${searchType} Record ID`}
                      placeholder="e.g. con_123 or credential_uuid"
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                    />

                    <TextField
                      fullWidth
                      label="SHA-256 Cryptographic Hash"
                      placeholder="e.g. 404E635266556A586..."
                      value={searchHash}
                      onChange={(e) => setSearchHash(e.target.value)}
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      color="secondary"
                      size="large"
                      startIcon={<SearchIcon />}
                      disabled={searching}
                    >
                      {searching ? 'Auditing Ledger...' : 'Verify Cryptographic Proof'}
                    </Button>
                  </Box>

                  {searchResult && (
                    <Box sx={{ mt: 3 }}>
                      {searchResult.error ? (
                        <Alert severity="error">{searchResult.error}</Alert>
                      ) : (
                        <Alert severity={searchResult.verified ? 'success' : 'error'} icon={searchResult.verified ? <VerifyIcon /> : null}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {searchResult.verified ? 'Verification Passed!' : 'Verification Failed!'}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {searchResult.message}
                          </Typography>
                          {searchResult.verified && (
                            <Box sx={{ mt: 1.5, fontSize: '11px', fontFamily: 'monospace' }}>
                              <Typography variant="caption" sx={{ display: 'block' }}>Logged ID: {searchResult.id}</Typography>
                              <Typography variant="caption" sx={{ wordBreak: 'break-all', display: 'block' }}>SHA256: {searchResult.hash}</Typography>
                            </Box>
                          )}
                        </Alert>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Platform Stats Card */}
            <Grid size={12}>
              <Card sx={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                    Ledger Metrics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={6}>
                      <Typography variant="caption" color="text.secondary">Total blocks mined:</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: 'secondary.main' }}>{blocks.length}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="caption" color="text.secondary">Ledger size on disk:</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: 'secondary.main' }}>{(blocks.length * 365).toLocaleString()} B</Typography>
                    </Grid>
                    <Grid size={12}>
                      <Typography variant="caption" color="text.secondary">Consensus Algorithm:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#fff' }}>Proof of Work (Difficulty Target: "00")</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Transaction History Log table */}
        <Grid size={12}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                On-Chain Transaction Log Receipts
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                This is the complete list of transaction receipts verified and appended to blocks.
              </Typography>

              {transactions.length === 0 ? (
                <Alert severity="info">No transactions verified on the ledger yet.</Alert>
              ) : (
                <TableContainer component={Paper} sx={{ border: '1px solid #1f2937', borderRadius: 2 }}>
                  <Table aria-label="blockchain transaction log table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Tx ID</TableCell>
                        <TableCell>Block Height</TableCell>
                        <TableCell>Tx Type</TableCell>
                        <TableCell>SHA-256 Hash Value</TableCell>
                        <TableCell>Transaction Writer</TableCell>
                        <TableCell>Timestamp</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {transactions.map((tx) => (
                        <TableRow key={tx.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: 'secondary.light' }}>{tx.txId}</TableCell>
                          <TableCell>Block #{tx.blockNumber}</TableCell>
                          <TableCell>
                            <Chip
                              label={tx.type}
                              size="small"
                              color={tx.type === 'CREDENTIAL_HASH' ? 'primary' : 'secondary'}
                              sx={{ fontWeight: 700, fontSize: '10px' }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '11px', wordBreak: 'break-all', maxWidth: 280 }}>
                            {tx.hashValue}
                          </TableCell>
                          <TableCell>{tx.issuer}</TableCell>
                          <TableCell sx={{ fontSize: '11px' }}>{new Date(tx.timestamp).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default BlockchainAudit;
