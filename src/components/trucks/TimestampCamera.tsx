import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { CameraView } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '@/theme';
import { formatFooterDate } from '@/utils/documentFooter';
import { captureVideoFrame, stampImageUri } from '@/utils/stampPhoto';

type CapturedPhoto = {
  uri: string;
  uploadedAt: string;
  indexNumber: number;
};

type Props = {
  visible: boolean;
  indexNumber: number;
  onAllocateIndex: () => number;
  onCancel: () => void;
  onCaptured: (photo: CapturedPhoto) => void;
};

export function TimestampCamera({ visible, indexNumber, onAllocateIndex, onCancel, onCaptured }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [now, setNow] = useState(() => new Date().toISOString());
  const [ready, setReady] = useState(false);
  const [shooting, setShooting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return undefined;
    setNow(new Date().toISOString());
    setReady(false);
    setError('');
    setShooting(false);
    const timer = setInterval(() => setNow(new Date().toISOString()), 1000);
    return () => clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return undefined;
    let cancelled = false;
    const start = async () => {
      try {
        const devices = navigator.mediaDevices;
        if (!devices?.getUserMedia) throw new Error('no-camera');
        let stream: MediaStream;
        try {
          stream = await devices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        } catch {
          stream = await devices.getUserMedia({ video: true, audio: false });
        }
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setReady(true);
      } catch {
        if (!cancelled) setError('Caméra indisponible. Autorisez l\'accès à l\'appareil photo.');
      }
    };
    void start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [visible]);

  const shoot = async () => {
    if (shooting || error) return;
    setShooting(true);
    const uploadedAt = new Date().toISOString();
    try {
      const uri = Platform.OS === 'web'
        ? captureVideoFrame(videoRef.current as HTMLVideoElement, uploadedAt)
        : await stampNative(uploadedAt);
      onAllocateIndex();
      onCaptured({ uri, uploadedAt, indexNumber });
    } catch {
      setError('La photo n\'a pas pu être prise.');
      setShooting(false);
    }
  };

  const stampNative = async (uploadedAt: string) => {
    const picture = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
    if (!picture?.uri) throw new Error('no-picture');
    return stampImageUri(picture.uri, uploadedAt);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.root}>
        <View style={styles.preview}>
          {Platform.OS === 'web' ? (
            React.createElement('video', {
              ref: (node: HTMLVideoElement | null) => { videoRef.current = node; },
              autoPlay: true,
              muted: true,
              playsInline: true,
              style: { width: '100%', height: '100%', objectFit: 'cover', backgroundColor: '#000' },
            })
          ) : (
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setReady(true)} />
          )}
          <View style={styles.footer} pointerEvents="none">
            <Text style={styles.footerText}>{formatFooterDate(now)}</Text>
          </View>
          {!ready && !error ? (
            <View style={styles.waiting}>
              <ActivityIndicator color={Colors.textInverse} />
            </View>
          ) : null}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.controls}>
          <TouchableOpacity onPress={onCancel} accessibilityRole="button" accessibilityLabel="Fermer l'appareil photo">
            <MaterialCommunityIcons name="close" size={28} color={Colors.textInverse} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.shutter, (!ready || shooting) && styles.shutterDisabled]}
            onPress={() => { void shoot(); }}
            disabled={!ready || shooting || !!error}
            accessibilityRole="button"
            accessibilityLabel="Prendre la photo"
          >
            <View style={styles.shutterInner} />
          </TouchableOpacity>
          <View style={styles.controlsSpacer} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  preview: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(28, 12, 8, 0.92)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'flex-end',
  },
  footerText: { color: '#FFFFFF', fontSize: 16, lineHeight: 22, fontWeight: '600' },
  waiting: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  error: { ...Typography.bodySmall, color: '#FFD6D6', textAlign: 'center', paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  shutter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: Colors.textInverse,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterDisabled: { opacity: 0.4 },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.textInverse },
  controlsSpacer: { width: 28 },
});
