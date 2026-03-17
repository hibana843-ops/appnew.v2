#!/usr/bin/env python3
"""
Barnsley Window API Test Suite
Tests all backend functionality including auth, products, admin features
"""
import requests
import sys
from datetime import datetime
import json

class BarnsleyWindowAPITester:
    def __init__(self, base_url="https://f1d2103c-b616-40ce-a4c3-24169715248b.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.admin_token = None
        self.user_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, token=None):
        """Run a single API test"""
        url = f"{self.api_base}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if token:
            test_headers['Authorization'] = f'Bearer {token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.text[:200]}...")
                except:
                    pass
                self.failed_tests.append(f"{name}: expected {expected_status}, got {response.status_code}")

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append(f"{name}: {str(e)}")
            return False, {}

    def test_basic_connectivity(self):
        """Test basic API connectivity"""
        print("=== Testing Basic Connectivity ===")
        success, _ = self.run_test("API Root", "GET", "", 200)
        return success

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n=== Testing Authentication ===")
        
        # Test admin login
        admin_success, admin_response = self.run_test(
            "Admin Login",
            "POST", 
            "auth/login",
            200,
            {"email": "admin@barnsleywindow.co.uk", "password": "admin123"}
        )
        
        if admin_success and 'token' in admin_response:
            self.admin_token = admin_response['token']
            print(f"✅ Admin token obtained")
        
        # Test user login  
        user_success, user_response = self.run_test(
            "User Login",
            "POST",
            "auth/login", 
            200,
            {"email": "james@example.com", "password": "password123"}
        )
        
        if user_success and 'token' in user_response:
            self.user_token = user_response['token']
            print(f"✅ User token obtained")
            
        # Test auth/me endpoint
        if self.admin_token:
            self.run_test("Admin Profile", "GET", "auth/me", 200, token=self.admin_token)
        
        return admin_success and user_success

    def test_public_products(self):
        """Test public product endpoints"""
        print("\n=== Testing Public Products ===")
        
        # Get all products
        products_success, products_response = self.run_test("Get All Products", "GET", "products", 200)
        
        # Get windows products
        self.run_test("Get Windows Products", "GET", "products?category=windows", 200)
        
        # Get doors products
        self.run_test("Get Doors Products", "GET", "products?category=doors", 200)
        
        # Get single product (using first product if available)
        if products_success and products_response.get('products'):
            product_id = products_response['products'][0]['id']
            self.run_test("Get Single Product", "GET", f"products/{product_id}", 200)
        
        return products_success

    def test_language_and_currency(self):
        """Test language and currency features"""
        print("\n=== Testing Language & Currency ===")
        
        # Test languages endpoint
        self.run_test("Get Languages", "GET", "languages", 200)
        
        # Test exchange rates
        self.run_test("Get Exchange Rates", "GET", "exchange-rates", 200)
        
        return True

    def test_admin_products(self):
        """Test admin product management"""
        if not self.admin_token:
            print("\n❌ Skipping admin tests - no admin token")
            return False
            
        print("\n=== Testing Admin Product Management ===")
        
        # Get all products as admin
        self.run_test("Admin Get Products", "GET", "admin/products", 200, token=self.admin_token)
        
        # Create a test product
        test_product = {
            "name": "Test Window API",
            "category": "windows",
            "price": 500.0,
            "description": "Test product created via API",
            "features": ["Test feature"],
            "materials": ["uPVC"],
            "colors": ["White"],
            "sizes": ["1000x1000mm"]
        }
        
        create_success, create_response = self.run_test(
            "Create Product", 
            "POST", 
            "admin/products", 
            200,
            test_product, 
            token=self.admin_token
        )
        
        # If product created successfully, try to update and delete it
        if create_success and create_response.get('success'):
            product_id = create_response.get('product', {}).get('id')
            if product_id:
                # Update product
                update_data = {"name": "Updated Test Window"}
                self.run_test(
                    "Update Product",
                    "PUT",
                    f"admin/products/{product_id}",
                    200,
                    update_data,
                    token=self.admin_token
                )
                
                # Delete product
                self.run_test(
                    "Delete Product",
                    "DELETE", 
                    f"admin/products/{product_id}",
                    200,
                    token=self.admin_token
                )
        
        return True

    def test_admin_orders(self):
        """Test admin order management"""
        if not self.admin_token:
            return True
            
        print("\n=== Testing Admin Order Management ===")
        
        # Get all orders
        self.run_test("Admin Get Orders", "GET", "admin/orders", 200, token=self.admin_token)
        
        return True

    def test_admin_users(self):
        """Test admin user management"""
        if not self.admin_token:
            return True
            
        print("\n=== Testing Admin User Management ===")
        
        # Get all users
        self.run_test("Admin Get Users", "GET", "admin/users", 200, token=self.admin_token)
        
        return True

    def test_admin_analytics(self):
        """Test admin analytics"""
        if not self.admin_token:
            return True
            
        print("\n=== Testing Admin Analytics ===")
        
        # Get analytics overview
        self.run_test("Analytics Overview", "GET", "admin/analytics/overview", 200, token=self.admin_token)
        
        # Get sales analytics
        self.run_test("Sales Analytics", "GET", "admin/analytics/sales", 200, token=self.admin_token)
        
        return True

    def test_translation_endpoints(self):
        """Test translation functionality"""
        print("\n=== Testing Translation ===")
        
        # Test single translation
        translation_data = {
            "text": "Premium Windows",
            "target_lang": "pl",
            "source_lang": "en"
        }
        
        self.run_test("Single Translation", "POST", "translate", 200, translation_data)
        
        return True

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Barnsley Window API Test Suite")
        print("=" * 50)
        
        # Run test suites in order
        self.test_basic_connectivity()
        self.test_auth_endpoints()
        self.test_public_products()
        self.test_language_and_currency()
        self.test_admin_products()
        self.test_admin_orders()
        self.test_admin_users()  
        self.test_admin_analytics()
        self.test_translation_endpoints()
        
        # Print final results
        print("\n" + "=" * 50)
        print("🏁 TEST SUMMARY")
        print("=" * 50)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  - {test}")
        else:
            print("\n✅ ALL TESTS PASSED!")
            
        return self.tests_passed == self.tests_run

def main():
    tester = BarnsleyWindowAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())