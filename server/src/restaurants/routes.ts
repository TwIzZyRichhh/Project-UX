import express from 'express';
import {
  getAllRestaurants,
  getRestaurant,
  getRestaurantMenu,
} from './controller.ts';

const restaurantRouter = express.Router();

/**
 * @api {get} /api/restaurants List restaurants
 * @apiName GetRestaurants
 * @apiGroup Restaurants
 * @apiSuccess {Object[]} restaurants Restaurant list.
 * @apiSuccess {Number} restaurants.restaurant_id Restaurant ID.
 * @apiSuccess {String} restaurants.name Restaurant name.
 * @apiSuccess {String} restaurants.location Address.
 * @apiSuccess {String} restaurants.restaurant_type Cuisine/type.
 * @apiSuccess {String} restaurants.restaurant_description Description.
 * @apiError (500) ServerError The restaurant list could not be loaded.
 */
restaurantRouter.route('/').get(getAllRestaurants);

/**
 * @api {get} /api/restaurants/:id Get restaurant
 * @apiName GetRestaurant
 * @apiGroup Restaurants
 * @apiParam {Number} id Restaurant ID.
 * @apiSuccess {Object[]} restaurant Matching restaurant row; an empty array if not found.
 * @apiError (500) ServerError The restaurant could not be loaded.
 */
restaurantRouter.route('/:id').get(getRestaurant);

/**
 * @api {get} /api/restaurants/menu/:id Get restaurant menu
 * @apiName GetRestaurantMenu
 * @apiGroup Restaurants
 * @apiParam {Number} id Restaurant ID.
 * @apiSuccess {Object[]} menu Menu items; an empty array if none are found.
 * @apiSuccess {Number} menu.food_id Food ID.
 * @apiSuccess {String} menu.menu_description Menu description.
 * @apiSuccess {String} menu.food_name Food name.
 * @apiSuccess {String} menu.price Price.
 * @apiSuccess {String} menu.special_diet Special diet information.
 * @apiError (500) ServerError The menu could not be loaded.
 */
restaurantRouter.route('/menu/:id').get(getRestaurantMenu);

export default restaurantRouter;
