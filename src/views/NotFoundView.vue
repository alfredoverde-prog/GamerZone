<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
onMounted(() => setTimeout(() => router.replace('/'), 3200))
</script>
<template><main class="container py-5 text-center"><h1 class="fw-bold">404: Página no encontrada 😭</h1><p>Cuenta hasta 3 😌</p> 
     <RouterLink to="/" class="btn btn-primary">o click aquí</RouterLink></main></template> 
