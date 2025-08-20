#!/usr/bin/env python3

import asyncio
import httpx
import json

async def test_api():
    """Test connection to the Topstep API"""
    print("Testing connection to Topstep API...")
    
    # Test URLs
    urls = [
        "https://api.topstepx.com/api/Auth/loginKey",
        "https://api.topstep.com/api/Auth/loginKey"
    ]
    
    # Test data
    data = {
        "userName": "test_user",
        "apiKey": "test_api_key"
    }
    
    headers = {"Content-Type": "application/json"}
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        for url in urls:
            try:
                print(f"\nTesting URL: {url}")
                response = await client.post(url, json=data, headers=headers)
                print(f"Status code: {response.status_code}")
                print(f"Response headers: {response.headers}")
                print(f"Response content: {response.text[:1000]}")
                
                if response.status_code == 200:
                    try:
                        json_response = response.json()
                        print(f"JSON response: {json.dumps(json_response, indent=2)}")
                    except Exception as e:
                        print(f"Failed to parse JSON: {str(e)}")
            except Exception as e:
                print(f"Error connecting to {url}: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_api())
