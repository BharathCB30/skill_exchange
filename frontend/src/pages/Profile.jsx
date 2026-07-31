import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Avatar,
  Button,
  Chip,
  Card,
  CardContent,
  CardActions,
  Grid,
  Rating,
  LinearProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper,
  Stack,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Snackbar,
  Tab,
  Tabs
} from "@mui/material";
import {
  LocationOn as LocationIcon,
  Edit as EditIcon,
  GitHub as GitHubIcon,
  Launch as LaunchIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  PersonAdd as PersonAddIcon,
  Email as EmailIcon,
  Close as CloseIcon,
  Check as CheckIcon,
  Cancel as CancelIcon,
  SwapHoriz as SwapIcon
} from "@mui/icons-material";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  // Edit profile state
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  // Swap requests state
  const [swapRequests, setSwapRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  const navigate = useNavigate();

  const dummyProjects = [
    {
      id: 1,
      title: "Expense Tracker",
      description: "A full-stack application to track daily expenses with data visualization using Chart.js.",
      link: "https://github.com"
    },
    {
      id: 2,
      title: "Quiz App",
      description: "An interactive real-time quiz platform built with React and Socket.io for multiplayer experience.",
      link: "https://github.com"
    }
  ];

  const dummyReviews = [
    { id: 1, user: "Amit Sharma", rating: 5, comment: "Excellent mentor! Explanations were crystal clear." },
    { id: 2, user: "Sneha Patel", rating: 4, comment: "Great session on React hooks. Very patient and knowledgeable." }
  ];

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auth/profile");
      const profile = res.data;
      setUser({
        ...profile,
        profileCompletion: calculateCompletion(profile)
      });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        setUser({
          username: "User",
          bio: "",
          location: "",
          email: "",
          skillsOffered: [],
          skillsWanted: [],
          profileCompletion: 20,
          avatar: ""
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletion = (profile) => {
    let score = 0;
    if (profile.username) score += 20;
    if (profile.bio) score += 20;
    if (profile.location) score += 15;
    if (profile.skillsOffered?.length > 0) score += 20;
    if (profile.skillsWanted?.length > 0) score += 15;
    if (profile.avatar) score += 10;
    return score;
  };

  const fetchSwapRequests = async () => {
    setRequestsLoading(true);
    try {
      const res = await api.get("/swaps/my-requests");
      setSwapRequests(res.data);
    } catch (err) {
      console.error("Error fetching swap requests", err);
    } finally {
      setRequestsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchSwapRequests();
  }, [navigate]);

  const handleEditOpen = () => {
    setEditForm({
      username: user?.username || "",
      bio: user?.bio || "",
      location: user?.location || "",
      title: user?.title || "",
      skillsOffered: user?.skillsOffered?.join(", ") || "",
      skillsWanted: user?.skillsWanted?.join(", ") || "",
    });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    try {
      const formData = new FormData();
      formData.append("username", editForm.username);
      formData.append("bio", editForm.bio);
      formData.append("location", editForm.location);
      formData.append("title", editForm.title);
      formData.append("skillsOffered", JSON.stringify(
        editForm.skillsOffered.split(",").map(s => s.trim()).filter(Boolean)
      ));
      formData.append("skillsWanted", JSON.stringify(
        editForm.skillsWanted.split(",").map(s => s.trim()).filter(Boolean)
      ));

      const res = await api.put("/users/profile", formData);
      // Update localStorage with fresh data
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...stored, ...res.data.user }));
      await fetchProfile();
      setEditOpen(false);
      setSnackbar({ open: true, message: "Profile updated successfully!", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.message || "Failed to update profile", severity: "error" });
    } finally {
      setEditLoading(false);
    }
  };

  const handleSwapAction = async (requestId, status) => {
    try {
      await api.put(`/swaps/status/${requestId}`, { status });
      setSnackbar({ open: true, message: `Request ${status} successfully!`, severity: "success" });
      fetchSwapRequests();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.message || "Failed to update request", severity: "error" });
    }
  };

  const userId = (() => {
    try { const u = JSON.parse(localStorage.getItem("user") || "{}"); return u.id || u._id; } catch { return null; }
  })();

  const incomingRequests = swapRequests.filter(r => r.receiver?._id === userId && r.status === "pending");
  const outgoingRequests = swapRequests.filter(r => r.sender?._id === userId);

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#f5f7f9" }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: "#f3f4f6", minHeight: "100vh" }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4, mt: 4 }}>
        <Grid container spacing={3}>

          {/* Main Left Column */}
          <Grid item xs={12} md={8}>

            {/* Profile Header */}
            <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, mb: 3, position: 'relative', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #e5e7eb' }}>
              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '100px', background: 'linear-gradient(90deg, #4f46e5 0%, #a855f7 100%)' }} />
              <Box sx={{ mt: 6, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center', sm: 'flex-end' }, gap: 3 }}>
                <Avatar src={user?.avatar} sx={{ width: 140, height: 140, border: '5px solid white', boxShadow: '0 8px 16px rgba(0,0,0,0.1)', bgcolor: '#4f46e5', fontSize: '3rem' }}>
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flexGrow: 1, textAlign: { xs: 'center', sm: 'left' }, mb: 1 }}>
                  <Typography variant="h4" fontWeight="800" gutterBottom sx={{ color: '#111827' }}>
                    {user?.username}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 0.5, fontWeight: 500 }}>
                    {user?.title || "Member"}
                  </Typography>
                  {user?.bio && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      {user.bio}
                    </Typography>
                  )}
                  {user?.location && (
                    <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', sm: 'flex-start' }} alignItems="center" sx={{ color: 'text.secondary' }}>
                      <LocationIcon fontSize="small" />
                      <Typography variant="body2">{user.location}</Typography>
                    </Stack>
                  )}
                </Box>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={handleEditOpen}
                    sx={{ borderRadius: '20px', px: 3, bgcolor: '#111827', '&:hover': { bgcolor: '#1f2937' }, textTransform: 'none', fontWeight: 600 }}
                  >
                    Edit Profile
                  </Button>
                </Stack>
              </Box>
            </Paper>

            {/* Tabs: Skills / Swap Requests / Projects */}
            <Paper elevation={0} sx={{ borderRadius: 4, mb: 3, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ borderBottom: '1px solid #e5e7eb', px: 2 }}>
                <Tab label="Skills" />
                <Tab label={`Swap Requests ${incomingRequests.length > 0 ? `(${incomingRequests.length})` : ""}`} />
                <Tab label="Projects" />
              </Tabs>

              {/* Tab 0: Skills */}
              {activeTab === 0 && (
                <Box sx={{ p: 4 }}>
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight="700" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Skills I Offer</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {user?.skillsOffered?.length > 0 ? user.skillsOffered.map((skill, i) => (
                        <Chip key={i} label={skill} sx={{ bgcolor: '#e0e7ff', color: '#4338ca', fontWeight: '600' }} />
                      )) : <Typography color="text.secondary" variant="body2">No skills added yet. Edit your profile!</Typography>}
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight="700" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Skills I Want to Learn</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {user?.skillsWanted?.length > 0 ? user.skillsWanted.map((skill, i) => (
                        <Chip key={i} label={skill} sx={{ bgcolor: '#fdf2f8', color: '#be185d', fontWeight: '600', border: '1px solid #fbcfe8' }} />
                      )) : <Typography color="text.secondary" variant="body2">No interests added yet. Edit your profile!</Typography>}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Tab 1: Swap Requests */}
              {activeTab === 1 && (
                <Box sx={{ p: 3 }}>
                  {requestsLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress size={28} /></Box>
                  ) : (
                    <>
                      {/* Incoming pending */}
                      <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 2, color: '#374151' }}>
                        Incoming Requests {incomingRequests.length > 0 && <Chip label={incomingRequests.length} size="small" color="error" sx={{ ml: 1 }} />}
                      </Typography>
                      {incomingRequests.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>No pending incoming requests.</Typography>
                      ) : (
                        <Stack spacing={2} sx={{ mb: 3 }}>
                          {incomingRequests.map(r => (
                            <Paper key={r._id} elevation={0} sx={{ p: 2.5, border: '1px solid #e5e7eb', borderRadius: 3, borderLeft: '4px solid #4f46e5' }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
                                <Box>
                                  <Typography fontWeight={700}>{r.sender?.username || "Unknown"}</Typography>
                                  <Typography variant="body2" color="text.secondary">Offers: <strong>{r.skillOffered}</strong> · Wants: <strong>{r.skillWanted}</strong></Typography>
                                  {r.message && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontStyle: 'italic' }}>"{r.message}"</Typography>}
                                </Box>
                                <Stack direction="row" spacing={1}>
                                  <Button size="small" variant="contained" startIcon={<CheckIcon />} onClick={() => handleSwapAction(r._id, "accepted")}
                                    sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
                                    Accept
                                  </Button>
                                  <Button size="small" variant="outlined" startIcon={<CancelIcon />} onClick={() => handleSwapAction(r._id, "declined")}
                                    sx={{ borderColor: '#ef4444', color: '#ef4444', '&:hover': { borderColor: '#dc2626', bgcolor: 'rgba(239,68,68,0.05)' }, borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
                                    Decline
                                  </Button>
                                </Stack>
                              </Stack>
                            </Paper>
                          ))}
                        </Stack>
                      )}

                      {/* Sent requests */}
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 2, color: '#374151' }}>Sent Requests</Typography>
                      {outgoingRequests.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">You haven't sent any swap requests yet.</Typography>
                      ) : (
                        <Stack spacing={2}>
                          {outgoingRequests.map(r => (
                            <Paper key={r._id} elevation={0} sx={{ p: 2.5, border: '1px solid #e5e7eb', borderRadius: 3 }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                                <Box>
                                  <Typography fontWeight={700}>To: {r.receiver?.username || "Unknown"}</Typography>
                                  <Typography variant="body2" color="text.secondary">Offers: <strong>{r.skillOffered}</strong> · Wants: <strong>{r.skillWanted}</strong></Typography>
                                </Box>
                                <Chip
                                  label={r.status}
                                  size="small"
                                  sx={{
                                    bgcolor: r.status === 'accepted' ? '#d1fae5' : r.status === 'declined' ? '#fee2e2' : '#fef3c7',
                                    color: r.status === 'accepted' ? '#065f46' : r.status === 'declined' ? '#991b1b' : '#92400e',
                                    fontWeight: 700,
                                    textTransform: 'capitalize'
                                  }}
                                />
                              </Stack>
                            </Paper>
                          ))}
                        </Stack>
                      )}
                    </>
                  )}
                </Box>
              )}

              {/* Tab 2: Projects */}
              {activeTab === 2 && (
                <Box sx={{ p: 3 }}>
                  <Grid container spacing={3}>
                    {dummyProjects.map(project => (
                      <Grid item xs={12} sm={6} key={project.id}>
                        <Card elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid #e5e7eb', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(0,0,0,0.08)' } }}>
                          <CardContent sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>{project.title}</Typography>
                            <Typography variant="body2" color="text.secondary">{project.description}</Typography>
                          </CardContent>
                          <CardActions sx={{ p: 2, pt: 0 }}>
                            <Button size="small" startIcon={<GitHubIcon />} href={project.link} target="_blank" sx={{ textTransform: 'none', color: '#111827', fontWeight: 600 }}>View on GitHub</Button>
                            <Button size="small" startIcon={<LaunchIcon />} sx={{ textTransform: 'none', fontWeight: 600 }}>Live Demo</Button>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </Paper>

            {/* Ratings & Reviews */}
            <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e5e7eb', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">Ratings & Reviews</Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Rating value={4.5} precision={0.5} readOnly size="small" />
                  <Typography variant="body2" fontWeight="700">4.5 / 5.0</Typography>
                </Stack>
              </Box>
              <List disablePadding>
                {dummyReviews.map((review, index) => (
                  <React.Fragment key={review.id}>
                    <ListItem alignItems="flex-start" sx={{ px: 0, py: 2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: '#f3f4f6', color: '#6b7280' }}>{review.user.charAt(0)}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography fontWeight="bold">{review.user}</Typography><Rating value={review.rating} size="small" readOnly /></Box>}
                        secondary={<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{review.comment}</Typography>}
                      />
                    </ListItem>
                    {index < dummyReviews.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Grid>

          {/* Right Sidebar */}
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, mb: 3, border: '1px solid #e5e7eb' }}>
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Profile Completion</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box sx={{ flexGrow: 1, mr: 1 }}>
                  <LinearProgress variant="determinate" value={user?.profileCompletion || 0} sx={{ height: 8, borderRadius: 5, bgcolor: '#f3f4f6', '& .MuiLinearProgress-bar': { backgroundColor: '#10b981' } }} />
                </Box>
                <Typography variant="body2" color="text.secondary" fontWeight="700">{user?.profileCompletion || 0}%</Typography>
              </Box>
              <Typography variant="caption" color="text.secondary">Complete your profile to get 2x more swap requests!</Typography>
            </Paper>

            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid #e5e7eb' }}>
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>Quick Info</Typography>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <EmailIcon fontSize="small" sx={{ color: '#6b7280' }} />
                  <Typography variant="body2">{user?.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <SwapIcon fontSize="small" sx={{ color: '#6b7280' }} />
                  <Typography variant="body2">{swapRequests.length} swap request(s)</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CheckCircleIcon fontSize="small" sx={{ color: '#10b981' }} />
                  <Typography variant="body2">Verified Account</Typography>
                </Box>
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Button variant="outlined" fullWidth onClick={handleEditOpen}
                sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600, borderColor: '#e5e7eb', color: '#374151', '&:hover': { borderColor: '#4f46e5', color: '#4f46e5' } }}>
                ✏️ Edit My Profile
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Edit Profile
          <IconButton onClick={() => setEditOpen(false)} size="small"><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Full Name" value={editForm.username || ""} onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))} fullWidth />
            <TextField label="Professional Title" value={editForm.title || ""} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} fullWidth />
            <TextField label="Bio" value={editForm.bio || ""} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} fullWidth multiline rows={2} placeholder="Tell others about yourself..." />
            <TextField label="Location" value={editForm.location || ""} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))} fullWidth placeholder="e.g. Mumbai, India" />
            <TextField label="Skills I Offer (comma separated)" value={editForm.skillsOffered || ""} onChange={e => setEditForm(f => ({ ...f, skillsOffered: e.target.value }))} fullWidth placeholder="React, Node.js, Python" />
            <TextField label="Skills I Want to Learn (comma separated)" value={editForm.skillsWanted || ""} onChange={e => setEditForm(f => ({ ...f, skillsWanted: e.target.value }))} fullWidth placeholder="ML, Design, DevOps" />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setEditOpen(false)} sx={{ textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSave} disabled={editLoading}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, bgcolor: '#4f46e5', '&:hover': { bgcolor: '#4338ca' } }}>
            {editLoading ? <CircularProgress size={20} color="inherit" /> : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar feedback */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))} sx={{ fontWeight: 600 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Footer />
    </Box>
  );
};

export default Profile;