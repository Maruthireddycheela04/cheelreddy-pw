# TASK 5 — Bug Hunt: Detect Defects on SauceDemo (HARD)
# Website: https://www.saucedemo.com
# Credentials: All passwords are "secret_sauce"
#
# Write your own Gherkin scenarios AND step definitions for this task.
#
# SauceDemo ships with INTENTIONALLY BUGGY users.
# Your job is to detect bugs by comparing buggy users against
# standard_user (baseline) behavior.
#
# Users:
#   standard_user  → Works correctly (use as baseline)
#   problem_user   → Has UI/functional bugs
#
# Approach:
#   1. Run a flow with standard_user → note the expected behavior
#   2. Run the same flow with problem_user → catch the deviation
#   3. Assert the specific defect with a clear failure message

@task5
Feature: Bug Hunt — Detect Real Defects
  As a QE engineer
  I want to detect bugs in SauceDemo's problem_user account
  So that I can document defects by comparing against baseline behavior

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: Detect broken product sorting for problem_user
    Given I log in to SauceDemo as "standard_user" with password "secret_sauce"
    When I sort the inventory by "Name (Z to A)"
    Then I record the product order as baseline
    When I log out of SauceDemo and log in as "problem_user" with password "secret_sauce"
    And I sort the inventory by "Name (Z to A)"
    Then the product order should differ from baseline
    And I log the sorting defect details

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: Detect wrong items added to cart for problem_user
    Given I log in to SauceDemo as "problem_user" with password "secret_sauce"
    When I click Add to Cart for the first 3 products and note their names
    And I navigate to the SauceDemo cart
    Then the cart contents should differ from the clicked products
