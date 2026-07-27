#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Env, String, Address, Vec, Symbol};

#[contracttype]
pub struct Station {
    pub name: String,
    pub price: i128,     // 0.49 TL -> 49 olarak saklıyoruz (kuruş bazlı)
    pub status: Symbol,  // "available" | "occupied" | "outof"
    pub owner: Address,
}

#[contracttype]
pub enum DataKey {
    Stations,
    Points(Address),
}

#[contract]
pub struct VoltaraContract;

#[contractimpl]
impl VoltaraContract {
    pub fn add_station(env: Env, user: Address, name: String, price: i128, status: Symbol) {
        user.require_auth();

        let mut stations: Vec<Station> = env.storage().instance()
            .get(&DataKey::Stations).unwrap_or(Vec::new(&env));

        stations.push_back(Station {
            name: name.clone(),
            price,
            status: status.clone(),
            owner: user.clone(),
        });
        env.storage().instance().set(&DataKey::Stations, &stations);

        let key = DataKey::Points(user.clone());
        let current: i128 = env.storage().instance().get(&key).unwrap_or(0);
        env.storage().instance().set(&key, &(current + 10));

        env.events().publish(
            (symbol_short!("station"), symbol_short!("added")),
            (user, name, price, status),
        );
    }

    pub fn get_stations(env: Env) -> Vec<Station> {
        env.storage().instance().get(&DataKey::Stations).unwrap_or(Vec::new(&env))
    }

    pub fn get_points(env: Env, user: Address) -> i128 {
        env.storage().instance().get(&DataKey::Points(user)).unwrap_or(0)
    }
}

mod test;
