from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select
from selenium.common.exceptions import NoSuchElementException
from selenium.common.exceptions import NoAlertPresentException
import unittest, time, re

class FeaturedChallenge(unittest.TestCase):
    def setUp(self):
        self.driver = webdriver.Chrome(executable_path=r'') #Add your chromedriver path
        self.driver.implicitly_wait(30)
        self.base_url = "https://www.google.com/"
        self.verificationErrors = []
        self.accept_next_alert = True
    
    def test_featured_challenge(self):
        driver = self.driver
        driver.get("https://project-4-utm-solutions.onrender.com/featured")
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/aside/div/nav/a/div[2]/p").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[2]/div/div[4]/div[2]/div/button").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[2]/div/div[4]/div/button[2]/span").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[3]/div[2]/div/div/div[2]/div/button").click()
        driver.find_element_by_xpath("(.//*[normalize-space(text()) and normalize-space(.)='Updated 6/22/2025'])[1]/following::*[name()='svg'][2]").click()
    
    def is_element_present(self, how, what):
        try: self.driver.find_element(by=how, value=what)
        except NoSuchElementException as e: return False
        return True
    
    def is_alert_present(self):
        try: self.driver.switch_to_alert()
        except NoAlertPresentException as e: return False
        return True
    
    def close_alert_and_get_its_text(self):
        try:
            alert = self.driver.switch_to_alert()
            alert_text = alert.text
            if self.accept_next_alert:
                alert.accept()
            else:
                alert.dismiss()
            return alert_text
        finally: self.accept_next_alert = True
    
    def tearDown(self):
        self.driver.quit()
        self.assertEqual([], self.verificationErrors)

if __name__ == "__main__":
    unittest.main()
