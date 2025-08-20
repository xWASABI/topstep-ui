#!/usr/bin/env python3
"""
Test script to validate Topstep API connection and authentication
"""
import requests
import json
import sys
from datetime import datetime, timedelta

# API configuration
BASE_URL = "https://api.topstepx.com"
TEST_CONTRACT_ID = "CON.F.US.MNQ.U25"  # MNQ U25 contract

def test_ping():
    """Test if the API is responding"""
    try:
        url = f"{BASE_URL}/api/Status/ping"
        response = requests.get(url)
        print(f"✓ API Ping: {response.status_code} - {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"✗ API Ping failed: {e}")
        return False

def test_login(username, api_key):
    """Test API key authentication"""
    try:
        url = f"{BASE_URL}/api/Auth/loginKey"
        payload = {
            "userName": username,
            "apiKey": api_key
        }
        response = requests.post(url, json=payload)
        data = response.json()
        
        print(f"Login Response: {response.status_code}")
        print(f"Success: {data.get('success', False)}")
        
        if data.get('success'):
            token = data.get('token')
            print(f"✓ Authentication successful")
            print(f"Token: {token[:20]}..." if token else "No token received")
            return token
        else:
            print(f"✗ Authentication failed: {data.get('errorMessage', 'Unknown error')}")
            print(f"Error Code: {data.get('errorCode')}")
            return None
            
    except Exception as e:
        print(f"✗ Login failed: {e}")
        return None

def test_retrieve_bars(token):
    """Test retrieveBars endpoint"""
    if not token:
        print("✗ No token available for testing retrieveBars")
        return False
        
    try:
        url = f"{BASE_URL}/api/History/retrieveBars"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # Request last 5 minutes of 1-minute bars
        end_time = datetime.now()
        start_time = end_time - timedelta(minutes=5)
        
        payload = {
            "contractId": TEST_CONTRACT_ID,
            "live": True,
            "startTime": start_time.isoformat() + "Z",
            "endTime": end_time.isoformat() + "Z",
            "unit": 2,  # Minute
            "unitNumber": 1,
            "limit": 5,
            "includePartialBar": True
        }
        
        print(f"Testing retrieveBars for contract: {TEST_CONTRACT_ID}")
        print(f"Time range: {start_time.isoformat()} to {end_time.isoformat()}")
        
        response = requests.post(url, json=payload, headers=headers)
        data = response.json()
        
        print(f"retrieveBars Response: {response.status_code}")
        print(f"Success: {data.get('success', False)}")
        
        if data.get('success'):
            bars = data.get('bars', [])
            print(f"✓ Retrieved {len(bars)} bars")
            
            if bars:
                latest_bar = bars[-1]
                print(f"Latest bar:")
                print(f"  Time: {latest_bar.get('t')}")
                print(f"  Close: {latest_bar.get('c')}")
                print(f"  Volume: {latest_bar.get('v')}")
            else:
                print("No bars returned (market may be closed)")
            return True
        else:
            print(f"✗ retrieveBars failed: {data.get('errorMessage', 'Unknown error')}")
            print(f"Error Code: {data.get('errorCode')}")
            return False
            
    except Exception as e:
        print(f"✗ retrieveBars failed: {e}")
        return False

def main():
    print("=== Topstep API Connection Test ===\n")
    
    # Test 1: Ping the API
    print("1. Testing API connectivity...")
    if not test_ping():
        print("❌ API is not accessible")
        return
    
    print("\n2. Testing authentication...")
    print("Enter your Topstep credentials:")
    username = input("Username: ").strip()
    api_key = input("API Key: ").strip()
    
    if not username or not api_key:
        print("❌ Username and API key are required")
        return
    
    token = test_login(username, api_key)
    
    if token:
        print("\n3. Testing market data...")
        test_retrieve_bars(token)
    
    print("\n=== Test Complete ===")

if __name__ == "__main__":
    main()
