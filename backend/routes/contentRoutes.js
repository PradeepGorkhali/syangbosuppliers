import express from 'express';
import {
  listCatalogServices,
  createCatalogService,
  updateCatalogService,
  deleteCatalogService,
  listReviews,
  createReview,
  updateReview,
  deleteReview,
  listHeroSlides,
  createHeroSlide,
  updateHeroSlide,
  deleteHeroSlide,
  listContactContent,
  createContactContent,
  updateContactContent,
  deleteContactContent,
  submitContactMessage,
  listContactMessages,
  updateContactMessage,
  deleteContactMessage
} from '../controllers/contentController.js';
import { requireStaff } from '../utils/auth.js';

const router = express.Router();

// Service Catalog (public Services page)
router.get('/catalog-services', listCatalogServices);
router.post('/catalog-services', requireStaff, createCatalogService);
router.put('/catalog-services/:id', requireStaff, updateCatalogService);
router.delete('/catalog-services/:id', requireStaff, deleteCatalogService);

// Reviews / Testimonials (Homepage Carousel)
router.get('/reviews', listReviews);
router.post('/reviews', requireStaff, createReview);
router.put('/reviews/:id', requireStaff, updateReview);
router.delete('/reviews/:id', requireStaff, deleteReview);

// Hero Section Slides (Homepage Hero)
router.get('/hero-slides', listHeroSlides);
router.post('/hero-slides', requireStaff, createHeroSlide);
router.put('/hero-slides/:id', requireStaff, updateHeroSlide);
router.delete('/hero-slides/:id', requireStaff, deleteHeroSlide);

// Contact Page Content
router.get('/contact-content', listContactContent);
router.post('/contact-content', requireStaff, createContactContent);
router.put('/contact-content/:id', requireStaff, updateContactContent);
router.delete('/contact-content/:id', requireStaff, deleteContactContent);

// Contact Form Submissions
router.post('/contact', submitContactMessage);
router.get('/contact-messages', requireStaff, listContactMessages);
router.patch('/contact-messages/:id', requireStaff, updateContactMessage);
router.delete('/contact-messages/:id', requireStaff, deleteContactMessage);

export default router;
