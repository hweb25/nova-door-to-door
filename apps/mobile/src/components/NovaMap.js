// Map without any API key: MapLibre GL in a WebView, with free OpenFreeMap vector tiles.
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { MAPLIBRE_JS, MAPLIBRE_CSS } from './maplibreAssets';

const TEMPLATE = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>__MLCSS__</style>
<script>__MLJS__</script>
<style>
  html,body,#map{margin:0;height:100%;width:100%;background:#EEECE5}
  .m{width:22px;height:22px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;
     box-shadow:0 4px 12px rgba(0,0,0,.18);font:600 11px system-ui;color:#262626;box-sizing:border-box;transition:transform .15s}
  .todo{background:#262626}.todo::after{content:'';width:6px;height:6px;border-radius:50%;background:#fff}
  .accepted{background:#F9D54A}.accepted::after{content:'\\2665';font-size:11px}
  .refused{background:#D9D5CB}.refused::after{content:'\\00D7';font-size:14px}
  .absent{background:#fff;border-color:rgba(38,38,38,.35)}.absent::after{content:'';width:6px;height:6px;border:1.5px solid #262626;border-radius:1px}
  .later{background:#fff;border-color:#F9D54A;border-width:3px}.later::after{content:'';width:6px;height:6px;border-radius:50%;background:#262626}
  .due{outline:3px solid #F9D54A;outline-offset:1px}
  .active{transform:scale(1.45);border-color:#F9D54A;z-index:5}
  .me{width:18px;height:18px;border-radius:50%;background:#3B82F6;border:3px solid #fff;box-shadow:0 0 0 8px rgba(59,130,246,.18)}
  .maplibregl-ctrl-attrib{font-size:9px;opacity:.7}
</style></head><body><div id="map"></div><script>
  const post = (o) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o));
  let map, markers = {}, meMarker = null;
  window.onerror = (m) => post({ type: 'error', message: String(m).slice(0, 120) });
  try {
    if (typeof maplibregl === 'undefined') throw new Error('moteur de carte absent');
    if (!maplibregl.supported || !maplibregl.supported()) { /* v4 has no supported(); WebGL is checked below */ }
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL indisponible');
    map = new maplibregl.Map({ container: 'map', style: 'https://tiles.openfreemap.org/styles/positron',
      center: [-73.5673, 45.5017], zoom: 11, attributionControl: { compact: true }, pitchWithRotate: false, dragRotate: false });
    map.on('load', () => {
      map.addSource('route', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': 8 } });
      map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#262626', 'line-width': 4, 'line-dasharray': [0.1, 1.8] } });
      post({ type: 'ready' });
    });
    map.on('error', (e) => post({ type: 'error', message: String(e && e.error && e.error.message || 'map error') }));
  } catch (e) { post({ type: 'error', message: String(e) }); }
  window.setMarkers = (list) => {
    const seen = {};
    list.forEach((m) => {
      seen[m.id] = 1;
      let mk = markers[m.id];
      if (!mk) {
        const el = document.createElement('div');
        el.addEventListener('click', (ev) => { ev.stopPropagation(); post({ type: 'press', id: m.id }); });
        mk = markers[m.id] = new maplibregl.Marker({ element: el }).setLngLat([m.lng, m.lat]).addTo(map);
      }
      mk.setLngLat([m.lng, m.lat]);
      mk.getElement().className = 'm ' + m.kind + (m.due ? ' due' : '') + (m.active ? ' active' : '');
    });
    Object.keys(markers).forEach((id) => { if (!seen[id]) { markers[id].remove(); delete markers[id]; } });
  };
  window.setMe = (p) => {
    if (!p) return;
    if (!meMarker) { const el = document.createElement('div'); el.className = 'me'; meMarker = new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map); }
    meMarker.setLngLat([p.lng, p.lat]);
  };
  window.fit = (pts, pad) => {
    if (!pts.length) return;
    if (pts.length === 1) { map.easeTo({ center: [pts[0].lng, pts[0].lat], zoom: 15 }); return; }
    const b = new maplibregl.LngLatBounds();
    pts.forEach((p) => b.extend([p.lng, p.lat]));
    map.fitBounds(b, { padding: pad, maxZoom: 16, duration: 700 });
  };
  window.setRoute = (pts) => {
    const src = map.getSource('route'); if (!src) return;
    src.setData({ type: 'FeatureCollection', features: pts.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map((p) => [p.lng, p.lat]) } }] : [] });
  };
  window.fly = (p, z, offsetY) => map.easeTo({ center: [p.lng, p.lat], zoom: z || 16, offset: [0, offsetY || 0], duration: 600 });
</script></body></html>`;

// Inline the engine with a function replacer so `$` sequences in the library are kept verbatim.
const HTML = TEMPLATE.replace('__MLCSS__', () => MAPLIBRE_CSS).replace('__MLJS__', () => MAPLIBRE_JS.replace(/<\/script/gi, '<\\/script'));

const NovaMap = forwardRef(function NovaMap({ markers, me, route, onMarkerPress, style }, ref) {
  const web = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (ready) return undefined;
    const t = setTimeout(() => { if (!ready) { setFailed(true); setReason((r) => r || 'délai dépassé'); } }, 15000);
    return () => clearTimeout(t);
  }, [ready]);
  const run = (js) => web.current?.injectJavaScript(`try{${js}}catch(e){};true;`);

  useImperativeHandle(ref, () => ({
    fit: (points, pad = { top: 220, right: 60, bottom: 280, left: 60 }) =>
      run(`fit(${JSON.stringify(points.map((p) => ({ lat: p.latitude, lng: p.longitude })))}, ${JSON.stringify(pad)})`),
    flyTo: (p, zoom = 16, offsetY = -120) => run(`fly(${JSON.stringify({ lat: p.latitude, lng: p.longitude })}, ${zoom}, ${offsetY})`),
  }), []);

  useEffect(() => {
    if (ready) run(`setMarkers(${JSON.stringify(markers.map((m) => ({ id: m.id, lat: m.latitude, lng: m.longitude, kind: m.kind, due: !!m.due, active: !!m.active })))})`);
  }, [ready, markers]);

  useEffect(() => {
    if (ready) run(`setRoute(${JSON.stringify((route || []).map((p) => ({ lat: p.latitude, lng: p.longitude })))})`);
  }, [ready, route]);

  useEffect(() => {
    if (ready && me) run(`setMe(${JSON.stringify({ lat: me.latitude, lng: me.longitude })})`);
  }, [ready, me]);

  return (
    <View style={[StyleSheet.absoluteFill, style]}>
      <WebView
        ref={web}
        source={{ html: HTML, baseUrl: 'https://nova.local/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        androidLayerType="hardware"
        onRenderProcessGone={() => { setReady(false); setFailed(true); setReason('moteur de rendu redémarré'); }}
        setSupportMultipleWindows={false}
        overScrollMode="never"
        style={{ backgroundColor: '#EEECE5' }}
        onMessage={(e) => {
          let msg; try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
          if (msg.type === 'ready') { setReady(true); setFailed(false); }
          if (msg.type === 'error' && !ready) { setFailed(true); setReason(msg.message || ''); }
          if (msg.type === 'press') onMarkerPress?.(msg.id);
        }}
        onError={() => setFailed(true)}
      />
      {failed && !ready && (
        <View style={s.fallback} pointerEvents="none">
          <Text style={s.fallbackText}>Carte indisponible{reason ? ` (${reason})` : ''}. La liste et « Prochaine porte » fonctionnent toujours.</Text>
        </View>
      )}
    </View>
  );
});

const s = StyleSheet.create({
  fallback: { position: 'absolute', left: 24, right: 24, top: '45%', backgroundColor: '#FFF', borderRadius: 20, padding: 16 },
  fallbackText: { fontSize: 13, color: '#6E6E6E', textAlign: 'center' },
});

export default NovaMap;
