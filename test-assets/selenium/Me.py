from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select
from selenium.common.exceptions import NoSuchElementException
from selenium.common.exceptions import NoAlertPresentException
import unittest, time, re

class Me(unittest.TestCase):
    def setUp(self):
        self.driver = webdriver.Chrome(executable_path=r'') #Add your chromedriver path
        self.driver.implicitly_wait(30)
        self.base_url = "https://www.google.com/"
        self.verificationErrors = []
        self.accept_next_alert = True
    
    def test_me(self):
        driver = self.driver
        driver.get("https://project-4-utm-solutions.onrender.com/user/7289")
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/aside/div/nav/a[6]/div[2]/p").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div/div[2]/div/nav/button[2]").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div/div[2]/div/nav/button[3]").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div/div/div/a[2]/strong").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/nav/div/div[2]/div[2]/button/span").click()
        driver.get("https://project-4-utm-solutions.onrender.com/profile")
        driver.get("https://project-4-utm-solutions.onrender.com/strengths")
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div[2]/div/div/div[2]").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/button").click()
        time.sleep(2)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/button").click()
    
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
