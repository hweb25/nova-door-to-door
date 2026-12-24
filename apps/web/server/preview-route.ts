import { Router } from 'express';
import path from 'path';
import fs from 'fs';

const router = Router();

// Serve the new Association Khouna design preview
router.get('/preview', (req, res) => {
  const htmlContent = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Association Khouna - Nouveau Design</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        'azirm-purple': '#C678B6',
                        'azirm-purple-light': '#D693C6',
                        'azirm-purple-dark': '#A85496',
                        'azirm-purple-darker': '#7D3570'
                    }
                }
            }
        }
    </script>
    <style>
        .gradient-text {
            background: linear-gradient(135deg, #C678B6 0%, #A85496 100%);
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .glass {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .card-hover {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }
    </style>
</head>
<body class="bg-gray-50 font-sans">
    <div class="flex h-screen">
        <!-- Modern Sidebar -->
        <div class="w-72 bg-white shadow-xl flex flex-col">
            <!-- Header -->
            <div class="flex items-center p-6 border-b border-gray-200">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-azirm-purple rounded-lg flex items-center justify-center">
                        <span class="text-white font-bold text-lg">A</span>
                    </div>
                    <div class="ml-3">
                        <h1 class="text-xl font-bold text-azirm-purple">Association Khouna</h1>
                        <p class="text-xs text-gray-500">Fondation</p>
                    </div>
                </div>
            </div>
            
            <!-- Navigation -->
            <nav class="flex-1 px-4 py-6 space-y-2">
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl bg-gradient-to-r from-azirm-purple to-azirm-purple-light text-white shadow-lg">
                    <svg class="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                    </svg>
                    Tableau de Bord
                </a>
                
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <svg class="h-5 w-5 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                    </svg>
                    Collecteurs
                    <span class="ml-auto px-2 py-1 text-xs rounded-full bg-azirm-purple text-white">12</span>
                </a>
                
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <svg class="h-5 w-5 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                    </svg>
                    Donations
                </a>
                
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <svg class="h-5 w-5 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    Carte
                </a>
            </nav>
        </div>
        
        <!-- Main Content -->
        <div class="flex-1 flex flex-col overflow-hidden">
            <!-- Top Bar -->
            <header class="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
                <div class="flex items-center justify-between">
                    <h2 class="text-xl font-semibold text-gray-800">Tableau de Bord</h2>
                    <div class="flex items-center space-x-3">
                        <div class="w-8 h-8 bg-azirm-purple rounded-full flex items-center justify-center">
                            <span class="text-white text-sm font-medium">A</span>
                        </div>
                        <div class="text-sm">
                            <p class="font-medium text-gray-800">Admin</p>
                            <p class="text-gray-500">Administrateur</p>
                        </div>
                    </div>
                </div>
            </header>
            
            <!-- Dashboard Content -->
            <main class="flex-1 overflow-auto bg-gray-50 p-6">
                <div class="space-y-8">
                    <!-- Header -->
                    <div>
                        <h1 class="text-4xl font-bold gradient-text mb-2">
                            Tableau de Bord Association Khouna
                        </h1>
                        <p class="text-gray-600 text-lg">
                            Vue d'ensemble en temps réel de vos opérations de collecte
                        </p>
                    </div>
                    
                    <!-- Stats Grid -->
                    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div class="bg-white rounded-xl border border-l-4 border-l-emerald-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Dons Aujourd'hui</p>
                                <div class="p-2 rounded-full bg-emerald-100">
                                    <svg class="h-4 w-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                    </svg>
                                </div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">4 850,75 $</div>
                            <p class="text-xs text-emerald-600">+12% vs hier</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-blue-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Collecteurs Actifs</p>
                                <div class="p-2 rounded-full bg-blue-100">
                                    <svg class="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                                    </svg>
                                </div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">8</div>
                            <p class="text-xs text-blue-600">sur 12 total</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-azirm-purple p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Dons Cette Semaine</p>
                                <div class="p-2 rounded-full bg-purple-100">
                                    <svg class="h-4 w-4 text-azirm-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                                    </svg>
                                </div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">15 240,30 $</div>
                            <p class="text-xs text-azirm-purple">progression hebdomadaire</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-orange-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Don Moyen</p>
                                <div class="p-2 rounded-full bg-orange-100">
                                    <svg class="h-4 w-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                            </div>
                            <div class="text-2xl font-bold gradient-text">125,80 $</div>
                        </div>
                    </div>
                    
                    <!-- Activity Section -->
                    <div class="grid gap-6 lg:grid-cols-3">
                        <div class="lg:col-span-2 bg-white rounded-xl p-6 card-hover">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4">Activité Récente</h3>
                            <div class="space-y-4">
                                <div class="flex items-center space-x-4 p-4 rounded-lg border">
                                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-azirm-purple to-azirm-purple-light flex items-center justify-center">
                                        <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2"></path>
                                        </svg>
                                    </div>
                                    <div class="flex-1">
                                        <p class="font-medium text-gray-900">Lisa Martin</p>
                                        <p class="text-sm text-gray-600">9240 Av. Gabrielle-Roy, Anjou</p>
                                    </div>
                                    <p class="text-lg font-bold text-azirm-purple">5 037,01 $</p>
                                </div>
                                
                                <div class="flex items-center space-x-4 p-4 rounded-lg border">
                                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-azirm-purple to-azirm-purple-light flex items-center justify-center">
                                        <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2"></path>
                                        </svg>
                                    </div>
                                    <div class="flex-1">
                                        <p class="font-medium text-gray-900">Jacques Dubois</p>
                                        <p class="text-sm text-gray-600">2469 Langelier, St-Jonquière</p>
                                    </div>
                                    <p class="text-lg font-bold text-azirm-purple">750,00 $</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="bg-white rounded-xl p-6 card-hover">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4">Collecteurs</h3>
                            <div class="space-y-3">
                                <div class="flex items-center space-x-3 p-3 rounded-lg border">
                                    <div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <div class="w-3 h-3 bg-emerald-500 rounded-full"></div>
                                    </div>
                                    <div>
                                        <p class="font-medium text-sm">Sarah Johnson</p>
                                        <p class="text-xs text-gray-500">Vu: 14:30</p>
                                    </div>
                                    <span class="text-xs font-medium text-emerald-500 ml-auto">Actif</span>
                                </div>
                                
                                <div class="flex items-center space-x-3 p-3 rounded-lg border">
                                    <div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <div class="w-3 h-3 bg-emerald-500 rounded-full"></div>
                                    </div>
                                    <div>
                                        <p class="font-medium text-sm">Marc Tremblay</p>
                                        <p class="text-xs text-gray-500">Vu: 13:45</p>
                                    </div>
                                    <span class="text-xs font-medium text-emerald-500 ml-auto">Actif</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Footer -->
                    <div class="pt-6 border-t">
                        <div class="flex items-center justify-between text-sm text-gray-500">
                            <div class="flex items-center space-x-4">
                                <span>Dernière mise à jour: ${new Date().toLocaleTimeString('fr-CA')}</span>
                                <div class="flex items-center space-x-1">
                                    <div class="w-2 h-2 bg-azirm-purple rounded-full animate-pulse"></div>
                                    <span>Données en temps réel</span>
                                </div>
                            </div>
                            <div class="flex items-center space-x-4">
                                <span>12 collecteurs surveillés</span>
                                <span>Actualisation auto: 30s</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
</body>
</html>
  `;
  
  res.send(htmlContent);
});

export default router;