# TASK 6 — API + Browser (API UI) Testing
#
# Reference the same service and expectations as TASK 4:
#   tests/features/task4-api.feature
#   tests/steps/task4-api.steps.ts
# Base URL for HTTP calls: https://dummyjson.com
#
# This task adds a browser (Playwright Page) on top of APIRequestContext:
# validate data returned by the API also appears when the same resource
# is loaded in the browser (JSON rendered as the document body).
#
# Write your own Gherkin scenarios AND step definitions for this task.
# Use Playwright APIRequestContext for API calls — do NOT use external HTTP libraries.

@task6
Feature: API and browser correlation (API UI)
  As a QE engineer
  I want to validate API responses against what the browser shows for the same URLs
  So that UI clients and API consumers stay in sync

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: Single product - API then browser
    When I make a GET API call to "https://dummyjson.com/products/1"
    Then the API response status code is 200
    And the API response title is "Essence Mascara Lash Princess"
    When I open the browser at "https://dummyjson.com/products/1"
    Then the browser page body contains "Essence Mascara Lash Princess"
    And the browser page body contains "beauty"

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: Paginated user list - API then browser
    When I make a GET API call to "https://dummyjson.com/users?limit=5"
    Then the API response status code is 200
    And the API response users array has 5 items
    When I open the browser at "https://dummyjson.com/users?limit=5"
    Then the browser page body contains the first user email
    And the browser page body contains "@x.dummyjson.com"

  # ─── Scenario 3 ────────────────────────────────────────────────────
  Scenario: 404 error - API and browser correlation
    When I make a GET API call to "https://dummyjson.com/users/999"
    Then the API response status code is 404
    When I open the browser at "https://dummyjson.com/users/999"
    Then the browser page body contains a not found message
