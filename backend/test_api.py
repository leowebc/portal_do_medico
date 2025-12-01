"""
Script simples para testar a API
"""

import requests

try:
    # Testar health check
    response = requests.get("http://localhost:8000/api/health")
    print(f"Health check: {response.status_code} - {response.json()}")
    
    # Testar listar cargos
    response = requests.get("http://localhost:8000/api/cargos/")
    print(f"Listar cargos: {response.status_code}")
    if response.status_code == 200:
        print(f"  Cargos: {response.json()}")
    else:
        print(f"  Erro: {response.text}")
        
except Exception as e:
    print(f"Erro ao testar API: {e}")

