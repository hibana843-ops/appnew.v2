"""
Comprehensive Backend Tests for Barnsley Window Admin Panel
Tests: JWT Auth, Products CRUD, Categories, Orders, Users, Payments, Marketing, Content, Settings, Security
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://panel-preview-5.preview.emergentagent.com')

class TestAuth:
    """JWT Authentication tests"""
    
    admin_token = None
    customer_token = None
    
    def test_admin_login_success(self):
        """Test admin login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "admin@barnsleywindow.co.uk",
            "password": "admin123"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data, "Token not in response"
        assert "user" in data, "User not in response"
        assert data["user"]["role"] == "admin", f"Expected admin role, got {data['user']['role']}"
        assert data["user"]["email"] == "admin@barnsleywindow.co.uk"
        TestAuth.admin_token = data["token"]
        print(f"Admin login successful, role: {data['user']['role']}")
    
    def test_customer_login_success(self):
        """Test customer login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "james@example.com",
            "password": "password123"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data, "Token not in response"
        assert "user" in data, "User not in response"
        assert data["user"]["role"] == "customer", f"Expected customer role, got {data['user']['role']}"
        TestAuth.customer_token = data["token"]
        print(f"Customer login successful, role: {data['user']['role']}")
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "wrong@email.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
    
    def test_admin_endpoint_no_token_returns_401(self):
        """Test admin endpoint without token returns 401"""
        response = requests.get(f"{BASE_URL}/api/admin/products")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
    
    def test_admin_endpoint_customer_token_returns_403(self):
        """Test admin endpoint with customer token returns 403"""
        if not TestAuth.customer_token:
            pytest.skip("No customer token available")
        headers = {"Authorization": f"Bearer {TestAuth.customer_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/products", headers=headers)
        assert response.status_code == 403, f"Expected 403, got {response.status_code}: {response.text}"
    
    def test_auth_me_with_token(self):
        """Test /auth/me endpoint with valid token"""
        if not TestAuth.admin_token:
            pytest.skip("No admin token available")
        headers = {"Authorization": f"Bearer {TestAuth.admin_token}"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "user" in data


class TestAnalytics:
    """Analytics endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            # Login to get token
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_analytics_overview(self):
        """Test GET /api/admin/analytics/overview returns expected fields"""
        response = requests.get(f"{BASE_URL}/api/admin/analytics/overview", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "total_orders" in data, "total_orders not in response"
        assert "total_revenue" in data, "total_revenue not in response"
        assert "total_users" in data, "total_users not in response"
        assert "total_products" in data, "total_products not in response"
        print(f"Analytics: orders={data['total_orders']}, revenue={data['total_revenue']}, users={data['total_users']}, products={data['total_products']}")


class TestProducts:
    """Product CRUD tests"""
    
    created_product_id = None
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_products_returns_seeded_data(self):
        """Test GET /api/admin/products returns 8 seeded products"""
        response = requests.get(f"{BASE_URL}/api/admin/products", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "products" in data
        products = data["products"]
        assert len(products) >= 8, f"Expected at least 8 products, got {len(products)}"
        print(f"Products count: {len(products)}")
    
    def test_create_product(self):
        """Test POST /api/admin/products creates new product"""
        payload = {
            "name": "TEST_New Window Model",
            "category": "windows",
            "price": 599,
            "description": "Test product for API testing",
            "inStock": True,
            "stockCount": 10
        }
        response = requests.post(f"{BASE_URL}/api/admin/products", headers=self.headers, json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        assert "product" in data
        product = data["product"]
        assert product["name"] == payload["name"]
        assert product["price"] == payload["price"]
        TestProducts.created_product_id = product["id"]
        print(f"Created product with id: {TestProducts.created_product_id}")
    
    def test_update_product(self):
        """Test PUT /api/admin/products/{id} updates product"""
        if not TestProducts.created_product_id:
            pytest.skip("No product created to update")
        
        payload = {"name": "TEST_Updated Window Model", "price": 699}
        response = requests.put(
            f"{BASE_URL}/api/admin/products/{TestProducts.created_product_id}",
            headers=self.headers,
            json=payload
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True
        print(f"Updated product: {TestProducts.created_product_id}")
    
    def test_delete_product(self):
        """Test DELETE /api/admin/products/{id} deletes product"""
        if not TestProducts.created_product_id:
            pytest.skip("No product created to delete")
        
        response = requests.delete(
            f"{BASE_URL}/api/admin/products/{TestProducts.created_product_id}",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True
        print(f"Deleted product: {TestProducts.created_product_id}")
        TestProducts.created_product_id = None


class TestCategories:
    """Category tests"""
    
    created_category_id = None
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_categories_returns_seeded_data(self):
        """Test GET /api/admin/categories returns 3 seeded categories"""
        response = requests.get(f"{BASE_URL}/api/admin/categories", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "categories" in data
        categories = data["categories"]
        assert len(categories) >= 3, f"Expected at least 3 categories, got {len(categories)}"
        print(f"Categories count: {len(categories)}")
    
    def test_create_category(self):
        """Test POST /api/admin/categories creates new category"""
        payload = {
            "name": "TEST_Skylights",
            "slug": "test-skylights",
            "description": "Test category",
            "is_active": True
        }
        response = requests.post(f"{BASE_URL}/api/admin/categories", headers=self.headers, json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True
        TestCategories.created_category_id = data.get("category", {}).get("id")
        print(f"Created category: {TestCategories.created_category_id}")
    
    def test_delete_category(self):
        """Test DELETE /api/admin/categories/{id}"""
        if not TestCategories.created_category_id:
            pytest.skip("No category to delete")
        response = requests.delete(
            f"{BASE_URL}/api/admin/categories/{TestCategories.created_category_id}",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print(f"Deleted category: {TestCategories.created_category_id}")


class TestOrders:
    """Order management tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_orders_returns_seeded_data(self):
        """Test GET /api/admin/orders returns 5 seeded orders"""
        response = requests.get(f"{BASE_URL}/api/admin/orders", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "orders" in data
        orders = data["orders"]
        assert len(orders) >= 5, f"Expected at least 5 orders, got {len(orders)}"
        print(f"Orders count: {len(orders)}")
    
    def test_update_order_status(self):
        """Test PUT /api/admin/orders/{id}/status updates status"""
        # First get an order
        response = requests.get(f"{BASE_URL}/api/admin/orders?limit=1", headers=self.headers)
        orders = response.json().get("orders", [])
        if not orders:
            pytest.skip("No orders available")
        
        order_id = orders[0]["id"]
        original_status = orders[0]["status"]
        new_status = "shipped" if original_status != "shipped" else "processing"
        
        response = requests.put(
            f"{BASE_URL}/api/admin/orders/{order_id}/status",
            headers=self.headers,
            json={"status": new_status}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True
        print(f"Updated order {order_id} status to: {new_status}")


class TestUsers:
    """User management tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_users(self):
        """Test GET /api/admin/users returns users"""
        response = requests.get(f"{BASE_URL}/api/admin/users", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "users" in data
        users = data["users"]
        assert len(users) >= 1, f"Expected at least 1 user, got {len(users)}"
        print(f"Users count: {len(users)}")
    
    def test_block_unblock_user(self):
        """Test POST /api/admin/users/{id}/block and unblock"""
        # Get a customer user to test with
        response = requests.get(f"{BASE_URL}/api/admin/users?role=customer", headers=self.headers)
        users = response.json().get("users", [])
        
        # Find a customer who is active
        active_customer = None
        for u in users:
            if u.get("status") == "active" and u.get("role") == "customer":
                active_customer = u
                break
        
        if not active_customer:
            pytest.skip("No active customer found")
        
        user_id = active_customer["id"]
        
        # Block user
        response = requests.post(
            f"{BASE_URL}/api/admin/users/{user_id}/block",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        print(f"Blocked user: {user_id}")
        
        # Unblock user
        response = requests.post(
            f"{BASE_URL}/api/admin/users/{user_id}/unblock",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print(f"Unblocked user: {user_id}")


class TestPayments:
    """Payment tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_payments(self):
        """Test GET /api/admin/payments returns payment data"""
        response = requests.get(f"{BASE_URL}/api/admin/payments", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "payments" in data
        print(f"Payments count: {len(data['payments'])}")
    
    def test_get_payment_stats(self):
        """Test GET /api/admin/payments/stats"""
        response = requests.get(f"{BASE_URL}/api/admin/payments/stats", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "stats" in data
        print(f"Payment stats: {data['stats']}")


class TestMarketing:
    """Marketing (promo codes & banners) tests"""
    
    created_promo_id = None
    created_banner_id = None
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_promo_codes(self):
        """Test GET /api/admin/promo-codes"""
        response = requests.get(f"{BASE_URL}/api/admin/promo-codes", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "promo_codes" in data
        codes = data["promo_codes"]
        assert len(codes) >= 3, f"Expected at least 3 promo codes, got {len(codes)}"
        print(f"Promo codes count: {len(codes)}")
    
    def test_create_promo_code(self):
        """Test POST /api/admin/promo-codes"""
        payload = {
            "code": "TEST_PROMO50",
            "discount": 50,
            "type": "fixed",
            "minOrder": 100,
            "maxUses": 10,
            "expiresAt": "2026-12-31",
            "is_active": True
        }
        response = requests.post(f"{BASE_URL}/api/admin/promo-codes", headers=self.headers, json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True
        TestMarketing.created_promo_id = data.get("promo_code", {}).get("id")
        print(f"Created promo code: {TestMarketing.created_promo_id}")
    
    def test_delete_promo_code(self):
        """Test DELETE /api/admin/promo-codes/{id}"""
        if not TestMarketing.created_promo_id:
            pytest.skip("No promo code to delete")
        response = requests.delete(
            f"{BASE_URL}/api/admin/promo-codes/{TestMarketing.created_promo_id}",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print(f"Deleted promo code: {TestMarketing.created_promo_id}")
    
    def test_get_banners(self):
        """Test GET /api/admin/banners"""
        response = requests.get(f"{BASE_URL}/api/admin/banners", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "banners" in data
        banners = data["banners"]
        assert len(banners) >= 3, f"Expected at least 3 banners, got {len(banners)}"
        print(f"Banners count: {len(banners)}")
    
    def test_create_and_delete_banner(self):
        """Test POST and DELETE /api/admin/banners"""
        payload = {
            "title": "TEST_Banner",
            "subtitle": "Test banner for API testing",
            "position": "homepage",
            "is_active": True
        }
        response = requests.post(f"{BASE_URL}/api/admin/banners", headers=self.headers, json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True
        banner_id = data.get("banner", {}).get("id")
        print(f"Created banner: {banner_id}")
        
        # Delete banner
        if banner_id:
            response = requests.delete(f"{BASE_URL}/api/admin/banners/{banner_id}", headers=self.headers)
            assert response.status_code == 200
            print(f"Deleted banner: {banner_id}")


class TestContent:
    """Content (pages & reviews) tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_pages(self):
        """Test GET /api/admin/pages"""
        response = requests.get(f"{BASE_URL}/api/admin/pages", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "pages" in data
        pages = data["pages"]
        assert len(pages) >= 5, f"Expected at least 5 pages, got {len(pages)}"
        print(f"Pages count: {len(pages)}")
    
    def test_get_reviews(self):
        """Test GET /api/admin/reviews"""
        response = requests.get(f"{BASE_URL}/api/admin/reviews", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "reviews" in data
        reviews = data["reviews"]
        assert len(reviews) >= 3, f"Expected at least 3 reviews, got {len(reviews)}"
        print(f"Reviews count: {len(reviews)}")


class TestSettings:
    """Settings tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_settings(self):
        """Test GET /api/admin/settings"""
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "settings" in data
        print(f"Settings: store_name={data['settings'].get('store_name', 'N/A')}")
    
    def test_update_settings(self):
        """Test PUT /api/admin/settings"""
        payload = {
            "store_name": "Barnsley Window",
            "store_email": "info@barnsleywindow.co.uk",
            "store_phone": "01226 234 567",
            "currency": "GBP",
            "vat_rate": 20.0,
            "free_shipping_threshold": 1000,
            "standard_shipping": 49,
            "express_shipping": 99
        }
        response = requests.put(f"{BASE_URL}/api/admin/settings", headers=self.headers, json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True
        print("Settings updated successfully")


class TestSecurity:
    """Security (logs & backups) tests"""
    
    @pytest.fixture(autouse=True)
    def setup_auth(self):
        if not TestAuth.admin_token:
            resp = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": "admin@barnsleywindow.co.uk",
                "password": "admin123"
            })
            if resp.status_code == 200:
                TestAuth.admin_token = resp.json().get("token")
        self.headers = {"Authorization": f"Bearer {TestAuth.admin_token}"} if TestAuth.admin_token else {}
    
    def test_get_admin_logs(self):
        """Test GET /api/admin/logs"""
        response = requests.get(f"{BASE_URL}/api/admin/logs", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "logs" in data
        print(f"Admin logs count: {len(data['logs'])}")
    
    def test_create_backup(self):
        """Test POST /api/admin/backup"""
        response = requests.post(f"{BASE_URL}/api/admin/backup", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True
        assert "backup_id" in data
        print(f"Backup created: {data['backup_id']}")
    
    def test_get_backups(self):
        """Test GET /api/admin/backups"""
        response = requests.get(f"{BASE_URL}/api/admin/backups", headers=self.headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "backups" in data
        print(f"Backups count: {len(data['backups'])}")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
