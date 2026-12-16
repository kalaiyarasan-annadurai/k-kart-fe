import { lazy, Suspense, useRef, useState } from "react";
import { Alert, Box, Button, ButtonBase, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import CloseIcon from "@mui/icons-material/Close";
import type { MapPoint } from "./LocationMap";
const LocationMap = lazy(() => import("./LocationMap"));

interface DeliveryPreference extends MapPoint { city: string; postcode: string; }
const STORAGE_KEY = "kkart-delivery-location";
const DEFAULT_LOCATION: DeliveryPreference = { city: "Chennai", postcode: "600119", lat: 12.9165, lng: 80.2306 };
function readSaved(): DeliveryPreference {
  try { const value = localStorage.getItem(STORAGE_KEY); return value ? { ...DEFAULT_LOCATION, ...JSON.parse(value) } : DEFAULT_LOCATION; }
  catch { return DEFAULT_LOCATION; }
}

export default function DeliveryLocation() {
  const [saved, setSaved] = useState(readSaved);
  const [open, setOpen] = useState(false);
  const [point, setPoint] = useState<MapPoint>({ lat: saved.lat, lng: saved.lng });
  const [city, setCity] = useState(saved.city);
  const [postcode, setPostcode] = useState(saved.postcode);
  const [busy, setBusy] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [error, setError] = useState("");
  const lookupTimer = useRef<number | null>(null);
  const lookupController = useRef<AbortController | null>(null);
  const lastLookupAt = useRef(0);
  const lookupCache = useRef(new Map<string, { city: string; postcode: string }>());

  const showDialog = () => { setPoint({ lat: saved.lat, lng: saved.lng }); setCity(saved.city); setPostcode(saved.postcode); setError(""); setOpen(true); };
  const lookupAddress = (selected: MapPoint) => {
    if (lookupTimer.current !== null) window.clearTimeout(lookupTimer.current);
    lookupController.current?.abort();
    const cacheKey = `${selected.lat.toFixed(5)},${selected.lng.toFixed(5)}`;
    const cached = lookupCache.current.get(cacheKey);
    if (cached) { setCity(cached.city); setPostcode(cached.postcode); setLookingUp(false); return; }
    const controller = new AbortController(); lookupController.current = controller;
    setLookingUp(true); setError("");
    const waitForRateLimit = Math.max(0, 1_100 - (Date.now() - lastLookupAt.current));
    lookupTimer.current = window.setTimeout(async () => {
      try {
        lastLookupAt.current = Date.now();
        const baseUrl = import.meta.env.VITE_NOMINATIM_URL || "https://nominatim.openstreetmap.org";
        const url = new URL("/reverse", baseUrl);
        url.search = new URLSearchParams({ format: "jsonv2", lat: String(selected.lat), lon: String(selected.lng), zoom: "16", addressdetails: "1" }).toString();
        const response = await fetch(url, { signal: controller.signal, headers: { "Accept-Language": "en" }, referrerPolicy: "origin" });
        if (!response.ok) throw new Error("Lookup unavailable");
        const result = await response.json();
        const address = result.address || {};
        const locality = address.city || address.town || address.village || address.suburb || address.municipality || address.county || "Selected area";
        const resultLocation = { city: locality, postcode: address.postcode || "" };
        lookupCache.current.set(cacheKey, resultLocation); setCity(resultLocation.city); setPostcode(resultLocation.postcode);
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === "AbortError")) setError("We could not identify the area for this pin. You can enter the city and PIN code yourself.");
      } finally { if (!controller.signal.aborted) setLookingUp(false); }
    }, waitForRateLimit);
  };
  const updatePoint = (selected: MapPoint) => { setPoint(selected); lookupAddress(selected); };
  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setError("Your browser does not support location access. You can move the map pin and enter your area manually."); return; }
    setBusy(true); setError("");
    navigator.geolocation.getCurrentPosition(position => {
      const selected = { lat: position.coords.latitude, lng: position.coords.longitude };
      setPoint(selected); lookupAddress(selected); setBusy(false);
    }, locationError => {
      const message = locationError.code === locationError.PERMISSION_DENIED ? "Location access was denied. Allow it in your browser settings, or choose an area on the map." : locationError.code === locationError.TIMEOUT ? "Getting your location took too long. Please try again or move the map pin." : "Your current location is unavailable. Try again or choose an area on the map.";
      setError(message); setBusy(false);
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };
  const chooseLocation = () => {
    const preference: DeliveryPreference = { city: city.trim() || "Selected area", postcode: postcode.trim(), ...point };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preference)); setSaved(preference);
    window.dispatchEvent(new CustomEvent<DeliveryPreference>("kkart-delivery-location-changed", { detail: preference })); setOpen(false);
  };
  const closeDialog = () => { lookupController.current?.abort(); if (lookupTimer.current !== null) window.clearTimeout(lookupTimer.current); setOpen(false); };

  return <>
    <Tooltip title="Choose delivery location">
      <ButtonBase onClick={showDialog} aria-label="Choose delivery location" sx={{ display: "flex", alignItems: "center", gap: 0.6, color: "inherit", borderRadius: 1, p: 0.5, textAlign: "left", whiteSpace: "nowrap" }}>
        <LocationOnIcon />
        <Box sx={{ display: { xs: "none", lg: "block" } }}><Typography variant="caption" sx={{ display: "block", lineHeight: 1.2 }} >Deliver to</Typography><Typography variant="body2" sx={{ fontWeight: 700 }}>{saved.city}{saved.postcode ? ` ${saved.postcode}` : ""}</Typography></Box>
      </ButtonBase>
    </Tooltip>
    <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="md" aria-labelledby="delivery-location-title">
      <DialogTitle id="delivery-location-title" sx={{ pr: 6 }}>Choose your delivery location<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Pin your area on the map or use your device’s current location.</Typography><IconButton onClick={closeDialog} aria-label="Close location picker" sx={{ position: "absolute", right: 12, top: 12 }}><CloseIcon /></IconButton></DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.2} sx={{ mb: 2 }}>
          <Button onClick={useCurrentLocation} disabled={busy} variant="contained" startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <MyLocationIcon />} sx={{ minHeight: 46, alignSelf: "flex-start", px: 2.5 }}>{busy ? "Finding location…" : "Use my current location"}</Button>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2}>
            <TextField label="Area or city" value={city} onChange={e => setCity(e.target.value)} sx={{ flex: 1 }} />
            <TextField label="PIN code" value={postcode} onChange={e => setPostcode(e.target.value.replace(/\D/g, "").slice(0, 6))} slotProps={{ htmlInput: {  inputMode: "numeric", maxLength: 6  } }} sx={{ width: { xs: "100%", sm: 165 } }} />
          </Stack>
        </Stack>
        {error && <Alert severity="info" sx={{ mb: 1.5 }}>{error}</Alert>}
        <Box sx={{ position: "relative" }}><Suspense fallback={<Box sx={{ height: 300, display: "grid", placeItems: "center", bgcolor: "#f1f3f6", borderRadius: 1.5 }}><CircularProgress size={24} /></Box>}><LocationMap point={point} onSelect={updatePoint} /></Suspense>{lookingUp && <Box sx={{ position: "absolute", right: 10, top: 10, zIndex: 500, display: "flex", alignItems: "center", gap: 0.8, bgcolor: "white", px: 1, py: 0.6, borderRadius: 1, boxShadow: 1 }}><CircularProgress size={15} /><Typography variant="caption">Looking up selected area…</Typography></Box>}</Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }} >Drag the pin or tap the map to adjust it. OpenStreetMap provides the map tiles. When you select a pin, its coordinates are sent to OpenStreetMap Nominatim to look up the nearby area and PIN code. Your device location is requested only after you tap “Use my current location.”</Typography>
        <Box sx={{ mt: 1.5, p: 1.4, bgcolor: "#f5f8ff", borderRadius: 1.5 }}><Typography variant="body2" sx={{ fontWeight: 700 }}>{lookingUp ? "Finding nearby area…" : `${city || "Selected area"}${postcode ? ` · ${postcode}` : ""}`}</Typography><Typography variant="caption" color="text.secondary">Delivery coverage is confirmed when you place your order.</Typography></Box>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}><Button onClick={closeDialog} color="inherit">Cancel</Button><Button onClick={chooseLocation} variant="contained">Use this location</Button></DialogActions>
    </Dialog>
  </>;
}
