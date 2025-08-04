from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select
from selenium.common.exceptions import NoSuchElementException
from selenium.common.exceptions import NoAlertPresentException
import unittest, time, re

class Explore(unittest.TestCase):
    def setUp(self):
        self.driver = webdriver.Chrome(executable_path=r'') #Add your chromedriver path
        self.driver.implicitly_wait(30)
        self.base_url = "https://www.google.com/"
        self.verificationErrors = []
        self.accept_next_alert = True
    
    def test_explore(self):
        driver = self.driver
        driver.get("https://project-4-utm-solutions.onrender.com/explore")
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/aside/div/nav/a[2]/div[2]").click()
        driver.get("https://project-4-utm-solutions.onrender.com/post/1928")
        time.sleep(5)
        driver.find_element_by_xpath("(.//*[normalize-space(text()) and normalize-space(.)='Technology'])[1]/following::*[name()='svg'][3]").click()
        driver.find_element_by_xpath("(.//*[normalize-space(text()) and normalize-space(.)='Follow'])[1]/following::*[name()='svg'][1]").click()
        time.sleep(5)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[2]/div/div/div/form/textarea").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[2]/div/div/div/form/textarea").clear()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div[2]/div/div/div/form/textarea").send_keys("ABCDE")
        driver.find_element_by_xpath("//button[@type='submit']").click()
        driver.get("https://project-4-utm-solutions.onrender.com/explore")
        time.sleep(5)
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/aside/div/nav/a[2]/div[2]").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div/button[2]").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div[2]/div/div/div/div/button[2]").click()
        driver.find_element_by_xpath("//div[@id='root']/div/main/div/div/main/div/div/button[3]").click()
    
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
