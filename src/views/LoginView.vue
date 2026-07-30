<template>
  <div class="login-root">
    <!-- Background orbs -->
    <div class="login-bg-orb lo1"></div>
    <div class="login-bg-orb lo2"></div>
    <div class="login-bg-orb lo3"></div>
    <div class="login-lines"></div>
 
    <div class="login-card">
 
      <!-- Logo -->
      <div class="login-logo-wrap">
        <div class="login-logo-box">
          <!-- SUMMIT BANK full SVG logo -->
          <img width="130" height="33" viewBox="0 0 190 48" fill="none" src="https://res.cloudinary.com/summitbank/image/upload/v1784535398/SBL_White_Logo_2_sbdp0g.svg">
       
        </div>
      </div>
 
      <div style="text-align:center; margin-bottom:20px">
        <div class="login-badge">
          <div class="login-badge-dot"></div>
          Secure Agent Portal
        </div>
      </div>
 
      <h1 class="login-heading">Welcome back</h1>
      <p class="login-sub">Sign in to your <strong>SUMMIT</strong> support console</p>
 
      <!-- Email -->
      <div class="field-group">
        <label class="field-label">Email Address</label>
        <div class="field-wrap">
          <svg class="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
          <input class="field-input" type="email" v-model="email" placeholder="agent@summit.com" @keyup.enter="handleLogin"/>
        </div>
      </div>
 
      <!-- Password -->
      <div class="field-group">
        <label class="field-label">Password</label>
        <div class="field-wrap">
          <svg class="field-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <input class="field-input" type="password" v-model="password" placeholder="••••••••" @keyup.enter="handleLogin"/>
        </div>
      </div>
 
      <p v-if="error" class="login-error">{{ error }}</p>
 
      <button class="btn-primary" :disabled="loading" @click="handleLogin">
        {{ loading ? 'Signing in…' : 'Sign In to Dashboard' }}
      </button>
 
      <div class="login-divider"><span>or continue with</span></div>
 
      <button class="btn-google" @click="handleLogin">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Sign in with Google
      </button>
 
      <div class="login-footer">
        Need access? <a href="#" @click.prevent>Contact your administrator</a>
      </div>
 
    </div>
  </div>
</template>
 
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
 
const router = useRouter()
const auth   = useAuthStore()
 
const email    = ref('')
const password = ref('')
const error    = ref('')
const loading  = ref(false)
 
async function handleLogin() {
  if (!email.value || !password.value) {
    error.value = 'Please enter your email and password.'
    return
  }
  loading.value = true
  error.value   = ''
  await new Promise(r => setTimeout(r, 800))   // simulate API delay
  const ok = auth.login(email.value, password.value)
  loading.value = false
  if (ok) router.push('/inbox')
  else error.value = 'Invalid credentials. Please try again.'
}
</script>
 
<style scoped>
.login-root {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #AF1F23 0%, #C6B07D 100%);
  position: relative; overflow: hidden;
}
.login-bg-orb { position: absolute; border-radius: 50%; filter: blur(90px); opacity: .22; pointer-events: none; }
.lo1 { width: 700px; height: 700px; background: #AF1F23; top: -250px; right: -150px; }
.lo2 { width: 500px; height: 500px; background: #C6B07D; bottom: -200px; left: -100px; }
.lo3 { width: 350px; height: 350px; background: #8B1810; top: 50%; left: 15%; transform: translateY(-50%); }
.login-lines {
  position: absolute; inset: 0; pointer-events: none; opacity: .07;
  background-image:
    repeating-linear-gradient(0deg,   transparent, transparent 60px, #C6B07D 60px, #C6B07D 61px),
    repeating-linear-gradient(90deg,  transparent, transparent 60px, #C6B07D 60px, #C6B07D 61px);
}
.login-card {
  background: rgba(255,252,248,.97); border-radius: 22px; padding: 52px 46px;
  width: 430px; max-width: 94vw; position: relative; z-index: 1;
  box-shadow: 0 32px 80px rgba(0,0,0,.4), 0 8px 24px rgba(175,31,35,.25),
              inset 0 1px 0 rgba(198,176,125,.3);
  border: 1px solid rgba(198,176,125,.2);
  animation: loginFadeIn .55s cubic-bezier(.34,1.56,.64,1) forwards;
}
@keyframes loginFadeIn {
  from { opacity: 0; transform: translateY(28px) scale(.97); }
  to   { opacity: 1; transform: none; }
}
.login-logo-wrap { display: flex; justify-content: center; margin-bottom: 36px; }
.login-logo-box {
  padding: 14px 22px; background: var(--sidebar-bg); border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,.35), inset 0 1px 0 rgba(198,176,125,.15);
  border: 1px solid rgba(198,176,125,.12);
}
.login-badge {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px;
  background: linear-gradient(135deg, rgba(198,176,125,.15), rgba(198,176,125,.05));
  border: 1px solid rgba(198,176,125,.3); border-radius: 99px;
  font-size: 11.5px; font-weight: 600; color: var(--gold-dark);
}
.login-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green-dot); }
.login-heading { font-size: 26px; font-weight: 800; color: var(--text-1); text-align: center; letter-spacing: -.5px; margin-bottom: 6px; }
.login-sub { color: var(--text-3); font-size: 13.5px; text-align: center; margin-bottom: 28px; font-family: var(--font-body); }
.login-sub strong { color: var(--brand); }
.login-error { color: var(--brand); font-size: 12.5px; margin-bottom: 8px; text-align: center; font-weight: 600; }
.login-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
.login-divider::before, .login-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
.login-divider span { font-size: 12px; color: var(--text-3); font-weight: 500; }
.btn-google {
  width: 100%; height: 46px; border: 1.5px solid var(--border-dark); border-radius: var(--radius);
  background: #fff; display: flex; align-items: center; justify-content: center; gap: 10px;
  font-size: 14px; font-weight: 600; color: var(--text-2);
  transition: all var(--transition); font-family: var(--font-main);
}
.btn-google:hover { background: var(--gold-light); border-color: var(--gold); }
.login-footer { text-align: center; margin-top: 22px; font-size: 12.5px; color: var(--text-3); }
.login-footer a { color: var(--brand); font-weight: 600; }
.btn-primary { margin-top: 6px; }
.btn-primary:disabled { opacity: .7; cursor: not-allowed; transform: none !important; }
</style>