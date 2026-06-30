# TASK 1 — Locators & Assertions
# Website: https://the-internet.herokuapp.com
#
# Write your own Gherkin scenarios AND step definitions for this task.
# URLs:
#   Login:  https://the-internet.herokuapp.com/login
#   Inputs: https://the-internet.herokuapp.com/inputs

@task1
Feature: Locators and Assertions
  As a QE engineer
  I want to verify login flows, error handling, and input interactions
  So that I can demonstrate proficiency with locators and assertions

  # ─── Scenario 1 ────────────────────────────────────────────────────
  Scenario: Verify login page elements
    Given I am on the login page
    Then the page heading should contain "Login Page"
    And the username field is visible
    And the password field is visible
    And the login button is visible with text "Login"

  # ─── Scenario 2 ────────────────────────────────────────────────────
  Scenario: Successful login with valid credentials
    Given I am on the login page
    When I enter username "tomsmith" and password "SuperSecretPassword!"
    And I click the login button
    Then the URL should contain "/secure"
    And the flash message should contain "You logged into a secure area!"
    And the logout button should be visible

  # ─── Scenario 3 ────────────────────────────────────────────────────
  Scenario Outline: Invalid login attempts
    Given I am on the login page
    When I enter username "<username>" and password "<password>"
    And I click the login button
    Then the URL should not contain "/secure"
    And the flash message should contain "<expected error message>"

    Examples:
      | username    | password    | expected error message    |
      | invaliduser | invalidpass | Your username is invalid! |
      | tomsmith    | wrongpass   | Your password is invalid! |

  # ─── Scenario 4 ────────────────────────────────────────────────────
  Scenario: Number input interactions
    Given I am on the number inputs page
    Then the number input should be visible and empty
    When I type "42" in the number input
    Then the number input value should be "42"
    When I clear the number input field
    Then the number input should be empty
    When I type "100" in the number input
    Then the number input value should be "100"
