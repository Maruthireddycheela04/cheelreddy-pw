# TASK 4 — REST API Testing
# API Base URL: https://dummyjson.com
#
# Write your own Gherkin scenarios AND step definitions for this task.
# Use Playwright's APIRequestContext — do NOT use external HTTP libraries.

@task4
Feature: REST API Testing
  As a QE engineer
  I want to test RESTful API endpoints
  So that I can validate CRUD operations and authentication

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: GET product list with limit
    When I send a GET request to "/products?limit=3"
    Then the response status should be 200
    And the response "limit" field should equal 3
    And the "products" array should have 3 items
    And each product should have id title price category and thumbnail fields
    And all product prices should be greater than 0

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: GET single user and 404 handling
    When I send a GET request to "/users/1"
    Then the response status should be 200
    And the response email should be "emily.johnson@x.dummyjson.com"
    When I send a GET request to "/users/999"
    Then the response status should be 404
    And the response should contain a "message" field

  # ─── Scenario 3 ────────────────────────────────────────────────────
  Scenario: POST create a new user
    When I send a POST request to "/users/add" with body:
      """
      { "firstName": "Playwright", "lastName": "Tester", "age": 25 }
      """
    Then the response status should be 201
    And the response "firstName" should equal "Playwright"
    And the response "lastName" should equal "Tester"
    And the response should have a numeric "id" field

  # ─── Scenario 4 ────────────────────────────────────────────────────
  Scenario: PUT and PATCH user updates
    When I send a PUT request to "/users/1" with body:
      """
      { "firstName": "Updated", "lastName": "Name" }
      """
    Then the response status should be 200
    And the response "firstName" should equal "Updated"
    And the response "lastName" should equal "Name"
    When I send a PATCH request to "/users/1" with body:
      """
      { "lastName": "Patched" }
      """
    Then the response status should be 200
    And the response "lastName" should equal "Patched"

  # ─── Scenario 5 ────────────────────────────────────────────────────
  Scenario: DELETE user and authentication
    When I send a DELETE request to "/users/1"
    Then the response status should be 200
    And the response boolean field "isDeleted" should be true
    When I send a POST request to "/auth/login" with body:
      """
      { "username": "emilys", "password": "emilyspass" }
      """
    Then the response status should be 200
    And the response should contain an "accessToken" field
    When I send a POST request to "/auth/login" with body:
      """
      { "username": "emilys" }
      """
    Then the response status should be 400
    And the response should contain a "message" field
