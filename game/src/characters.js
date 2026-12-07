// The two people on the quay: Pip, the player character, and Keeper Maren,
// the NPC who remembers what Pip has done. Both are drawn from canvas
// shapes so their silhouettes read at a glance: Pip small, teal coat, red
// scarf; Maren tall, grey shawl, white bun.

export function drawPip(ctx, pip, t) {
  const x = pip.x;
  const y = pip.y;
  const bob = pip.walking ? Math.abs(Math.sin(t / 110)) * 3 : Math.sin(t / 900) * 1.2;
  const dir = pip.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, alternating while walking.
  const legSwing = pip.walking ? Math.sin(t / 110) * 7 : 0;
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(-3 + legSwing, 0);
  ctx.moveTo(4, -26);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Teal coat.
  ctx.fillStyle = '#2e7d7a';
  ctx.beginPath();
  ctx.moveTo(-11, -52);
  ctx.quadraticCurveTo(0, -58, 11, -52);
  ctx.lineTo(13, -24);
  ctx.quadraticCurveTo(0, -20, -13, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#256664';
  ctx.fillRect(-13, -30, 26, 4);
  // Red scarf, fluttering behind.
  ctx.fillStyle = '#c23b2e';
  const flutter = Math.sin(t / 180) * 3;
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.quadraticCurveTo(-22, -48 + flutter, -26, -38 + flutter);
  ctx.lineTo(-18, -34 + flutter);
  ctx.quadraticCurveTo(-10, -42, -6, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-10, -54, 20, 6);
  // Head and cap.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -62, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7d7a';
  ctx.beginPath();
  ctx.arc(2, -64, 9.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-8, -66, 22, 4);
  // Eye, looking in the facing direction.
  ctx.fillStyle = '#1d1a26';
  ctx.beginPath();
  ctx.arc(6, -62, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMaren(ctx, state, t) {
  const x = 990;
  const y = 586;
  const sway = Math.sin(t / 1100) * 1.5;
  const pleased = state.flags.lanternLit;
  ctx.save();
  ctx.translate(x + sway, y);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long grey shawl over a plum dress.
  ctx.fillStyle = '#5e4a6e';
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.quadraticCurveTo(0, -136, 16, -128);
  ctx.lineTo(24, -6);
  ctx.quadraticCurveTo(0, 0, -24, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8a96';
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.quadraticCurveTo(0, -136, 16, -128);
  ctx.lineTo(20, -78);
  ctx.quadraticCurveTo(0, -70, -20, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 30, 50, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -100);
  ctx.quadraticCurveTo(0, -94, 18, -100);
  ctx.stroke();
  // Arm holding her small hand-lantern, raised when she is pleased.
  const armLift = pleased ? -14 : 0;
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -108);
  ctx.lineTo(30, -84 + armLift);
  ctx.stroke();
  // Hand-lantern: dark until the quay lantern is lit, then warm.
  ctx.fillStyle = pleased ? '#ffd98a' : '#2c3348';
  ctx.beginPath();
  ctx.moveTo(24, -92 + armLift);
  ctx.lineTo(38, -92 + armLift);
  ctx.lineTo(36, -72 + armLift);
  ctx.lineTo(26, -72 + armLift);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d1a26';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (pleased) {
    const glow = ctx.createRadialGradient(31, -82 + armLift, 4, 31, -82 + armLift, 46);
    glow.addColorStop(0, 'rgba(255, 206, 110, 0.6)');
    glow.addColorStop(1, 'rgba(255, 206, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-15, -128 + armLift, 92, 92);
  }
  // Head, white bun, kind eyes.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -142, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8ec';
  ctx.beginPath();
  ctx.arc(0, -150, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -156, 6, 0, Math.PI * 2);
  ctx.fill();
  // Smile when pleased, a worried line before.
  ctx.strokeStyle = '#1d1a26';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (pleased) ctx.arc(-2, -140, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(-2, -136, 4, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#1d1a26';
  ctx.beginPath();
  ctx.arc(-5, -144, 1.4, 0, Math.PI * 2);
  ctx.arc(3, -144, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
